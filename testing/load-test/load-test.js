import http from "k6/http";
import { sleep } from "k6";
import execution from "k6/execution";
import { SharedArray } from "k6/data";


// load the name file into memory
const names = new SharedArray('names', function () {
  return open('./player_names.txt')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== ''); // Remove empty lines
});


// load the messages file into memory
const test_data = new SharedArray('test_data', function () {
  return open('./testing_data.txt')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');
});

export const options = {
  scenarios: {
    submit_chat: {
      vus: 40, // 40 virtual users
      iterations: 5000, // 5000 conversations will be sent in
      executor: "shared-iterations",
      exec: "simulate_stream",
    },
  },
  thresholds: {
    "http_req_duration{scenario:simulate_stream}": ["p(95)<3000"],
    "http_req_failed{scenario:simulate_stream}": ["rate<0.01"],
  },
};

export function simulate_stream() {

    if (names.length === 0 || test_data.length === 0) {
      throw new Error("player_names.txt and testing_data.txt must not be empty");
    }

    const index = execution.scenario.iterationInTest * 2;
    // choose 2 player names
    const name1 = names[index % names.length];
    const name2 = names[(index+1)% names.length];

    // create timestamp from 10 hours ago
    let timestamp = Date.now() - (10 * 60 * 60 * 1000);

    // initialize randomly sized arrays for conversation elements
    const three_to_nine = 3 + Math.floor(Math.random() * 7);
    const messages = new Array(three_to_nine).fill(0);
    const timestamps = new Array(three_to_nine).fill(0);

    //for loop will run 3 - 9 times
    for(let i=0; i<three_to_nine; i++){
        const rand_index = Math.floor(Math.random() * test_data.length);

        //add a random message to worker message array
        messages[i]=(test_data[rand_index])


        //add a timestamp to worker timestamp array
        timestamps[i] = timestamp

        //increase the next timestamp by 1s + 0-10s
        let jitter = 1000 + Math.floor(Math.random() * 10000);
    
        //small prob for timestamp to increase by 1 hour
        if (Math.random() > .95){
            jitter = jitter + 60 * 60 * 1000
        }

        timestamp = timestamp + jitter;
    }

  

    // POST each chat with its associated timestamp to the pipeline
    const url = `http://localhost:8080/submit_job`;

    const scenarios = [[name1, name2], [name2, name1]];

    for(let i=0; i<three_to_nine; i++){

        let [n1, n2] = scenarios[Math.round(Math.random())];

        const payload = JSON.stringify({
            'from-user': n1,
            'to-user': n2,
            'event-time': new Date(timestamps[i]).toISOString(),
            message: messages[i]
        });
        const res = http.post(url, payload, {
            headers: { "Content-Type": "application/json" },
        });
    sleep(0.1);
    }

    sleep(0.1)
}
 

