import http from "k6/http";
import { sleep, SharedArray } from "k6";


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

    const index = execution.scenario.iterationInTest * 2;
    // choose 2 player names
    const name1 = names[index];
    const name2 = names[index+1];

    // choose 3 - 9 lines from gametox
    const messages = [];

    const three_to_nine = 3 + Math.floor(Math.random() * 7);

    for(let i=0; i<three_to_nine; i++){
        rand_index = Math.floor(Math.random() * test_data.length);

        messages.push(test_data)
    }

    // create timestamp from 10 hours ago
    let timestamp = Date.now() - (10 * 60 * 60 * 1000);

    const timestamps = new Array(three_to_nine).fill(0);
    timestamps.push(timestamp)

    // jitter 2 - 8 subsequent timestamps. 
    for(let i=1; i<three_to_nine; i++){

        let jitter = 1000 + Math.floor(Math.random() * 10000);
    
        // Small prob for timestamp to increase by 1 hour
        if (Math.random() > .95){
            jitter = jitter + 60 * 60 * 1000
        }

        timestamp = timestamp + jitter;

        timestamps.push(timestamp);
    }


    // POST each chat with its associated timestamp to the pipeline
    const url = `http://localhost:8080/submit_job`;

    const scenarios = [[name1, name2], [name2, name1]];

    for(let i=0; i<three_to_nine; i++){

        let [n1, n2] = scenarios[Math.round(Math.random())];

        const payload = JSON.stringify({
            to_user: n1,
            from_user: n2,
            message: messages.shift(),
            timestamp: timestamps.shift()
        });
        const res = http.post(url, payload, {
            headers: { "Content-Type": "application/json" },
        });
    sleep(0.1);
    }

    sleep(0.1)
}
 

