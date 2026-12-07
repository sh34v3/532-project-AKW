## docs/SERVICES.md

The entire pipeline is orchestrated in docker compose, with endpoints programmed in Python using FastAPI.



[![](https://mermaid.ink/img/pako:eNqNkE1v2zAMhv-KwFMH2JmUtfXHYcAaJ21R9LCsp9k9sBLtCJWtVJLbpkH--xAPzlAgA3Ik-fB5CW5BWkWQQ23sm1yhC-yhqFzVMcbYj3JJLz354B9ZHH9nV-UMldo8jvOxHoazs7WzqpfkYk_uVUv6cpQrTuTm_-eORA0ri3KJT0863P88nFicjs5PQ0d8Ud5h_Yx_j70uF0Z3z5-AscfiWGFAJg1hx76y4LDztXXtfvGmLLQP2pir-fJhzP2kudkeIXYsjqVB73W92Wtuj-Tf_suvDTYNqeGtBn3Q8hehk6sRhwgapxXkNRpPEbTkWtzXsN27KggraqmCnFXgSPXvsbTGugqqbgcRrLH7bW0LeXA9ReBs36wOrn6tMFChsXHYHrqOOkVuZvsuQC6SdJBAvoV3yEWaTbi4EPxyyoVIRJpGsIFc8OmEc5Fk04wniThPz3cRfAy5fJJcZGmWJt-4yHjKxe4Ph1DpNA?type=png)](https://mermaid.live/edit#pako:eNqNkE1v2zAMhv-KwNMKWJk_ktrxocAaJ2sx7NCsp9k9sBLtCJWtTJK3pkH-exEPzlAgA3Ik-fB5Ce5BGEmQQ63NH7FB69ljUdmqY4yxL-WafvXkvHtinN-w23KBUu6exvlYD8PFp601shdkuSP7Wwm6OssVF3LL_3NnooaVVbnG52flvz-cTiwuR5eXoSO-Kr9h_YJ_j_1arrTqXj4AY49xLtEjE5qwY5-Zt9i52tj2uHhXFsp5pfXtcv045n7Q3O3PEAfGudDonKp3R839mfz7f_m1xqYhObxVo_NK_CC0YjPiEEBjlYS8Ru0ogJZsi8ca9kdXBX5DLVWQswosyf6VC6ONraDqDhDAFrufxrSQe9tTANb0zebk6rcSPRUKG4vtqWupk2QXpu885FGaDRLI9_AKeRwmkyROo2k2TdJZADvI-XU2iWfhfB5lcRRn8_D6EMDbkBlNwulsPkvDLEvDaZYk6eEd1DvoqQ)

 - `caddy` : Caddy is an off the shelf load balancer that will divide incoming requests to our job producers

 - `producer-service`: these replicas maintain a connection to Kafka, plublishing jobs to it if it's healthy.

 - `RabbitMQ`: work queue for the pipeline

 - `Flink`: Flink is the main data processesing pipeline that will clean incoming data, while also applying any transformations necessary to chat logs before passing them to DistillBERT. Flink will also be responsible, ultimately, for classifying conversations as "flagged" or not.

 - `DistillBERT` : sentiment analysis engine trained on GameTox

- `ElasticSearch` : DBMS and pipeline terminas. Flagged chats go into the DBMS so they may be reviewed by a moderator.