# 532-project-AKW

### Team name: modBERT

### Team Roster

| Email                | GitHub Username |
| :------------------- | :-------------- |
| zalfano@umass.edu    |   Zarone |
| jkaros@umass.edu        | sh34v3          |
| pohsiangwang@umass.edu  | shane0311         |

### Project Documentation
- [Service List](docs/SERVICES.md)
- [Service Level Objectives](docs/SLO.md)

MMORPGs ubiquitously come with accompanying chat features for players to communicate both in communal chat rooms and private ones. These chat rooms are typically moderated, although the volume of the chat logs are far too high to be done by humans alone. Instead, the logs are put through a pipeline that flags windows of logs for malicious–bullying, harassment, or threatening–behavior. 

This project aims to construct an orchestrated pipeline of services that is capable of ingesting a stream of 1-on-1 chat logs between players, window the logs based on conversation, enrich and format the logs for classification by an ML model, tag conversations with sentiment scores by said model, then record those conversations in a searchable DBMS.

The entire system will be orchestrated by Docker Compose, with service instances for each component of the pipeline: requests will be load balanced using Caddy to producer replicas which then push the jobs to RabbitMQ as the work queue, Flink will consume jobs as the stream processor, DistillBERT will be used as the sentiment analyzer trained on the [GameTox dataset](https://github.com/therealthapa/eeuca-toxicity), and Elastic Search will be used as the DBMS that Flink writes to when it classifies a chat as flagged.

The GameTox dataset will also be used to synthetically generate our testing data. This will be done by concatenating 3-5 random statements from the dataset to form a "conversation" before being sent to the pipeline.

### Setup

1. Install Docker Desktop: https://docs.docker.com/get-started/get-docker/

2. Clone repo

3. Open Docker Desktop

4. Open a terminal in the repo directory and run the commands, which are responsible for training the sentiment analysis model

```bash
docker compose --profile train build trainer
docker compose --profile train run --rm trainer \
  --train /data/train.csv \
  --text-col message \
  --label-col label \
  --max-train-examples 6400
```

Training saves a resumable checkpoint every 50 steps, as well as at the end of
each epoch, under `models/gametox-distilbert/checkpoints`. It resumes from the
latest checkpoint on subsequent runs. Up to 49 steps since the last checkpoint
may be lost if training stops unexpectedly; change the interval with
`--checkpoint-steps`. To train from scratch, use a different `--output`
directory.

It might take a little bit to start up the first time, this is because Docker needs to download and build the Virtual Machine images. Eventually, things will settle and the pipeline will be ready.

5. To have the application running, run `docker compose up --build -d`

6. When you're done using the pipeline, shut it down : `docker compose down -v`

You can also control the project from the Docker Desktop GUI

#### View Elasticsearch results

When the Compose stack is running, open Kibana at [http://localhost:5601](http://localhost:5601). In **Discover**, create a data view for `toxicity-results*` if prompted to see the results written by Flink. The index stores fields such as `text`, `label`,
`label_id`, `confidence`, `error`, and `@timestamp`. Results appear after messages have been processed by the pipeline.

You can also inspect Elasticsearch directly at [http://localhost:9200](http://localhost:9200). For example, `http://localhost:9200/_cat/indices?v` lists indices, and `http://localhost:9200/toxicity-results/_search?pretty` shows indexed documents.

#### Generate conversations and run a load test

With the GameTox dataset available at `data/train.csv`, generate the input conversations from the repository root:

```bash
docker compose --profile load-test run --rm conversation-generator
```

This writes `testing/conversations.json`. Start the load test with:

```bash
docker compose --profile load-test run --rm load-test
```
The load-test container targets Caddy inside the Compose network. It starts

Caddy and its dependencies if they are not already running. The generator and load-test services are opt-in and are not started by the default `docker compose up` command. To override the load-test virtual-user count, for example, run `docker compose --profile load-test run -e VUS=20 --rm load-test`.

#### Pipeline smoke tests

The [testing directory](./testing) contains the conversation generator, k6 load test, and smoke-test scripts. To send a single request into the pipeline:

1. First, make the script runnable on your machine: `chmod 755 test-pipeline`

2. With the pipeline running, execute the script: `./test-pipeline`



### Acknowledgements

The dataset used for this project was gleaned from the following paper.

[GameTox: A Comprehensive Dataset and Analysis for Enhanced Toxicity Detection in Online Gaming Communities](https://aclanthology.org/2025.naacl-short.37/) (Naseem et al., NAACL 2025)