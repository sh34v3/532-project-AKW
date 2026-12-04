```
         /\      Grafana   /‾‾/
    /\  /  \     |\  __   /  /
   /  \/    \    | |/ /  /   ‾‾\
  /          \   |   (  |  (‾)  |
 / __________ \  |_|\_\  \_____/


     execution: local
        script: load-test.js
        output: -

     scenarios: (100.00%) 1 scenario, 40 max VUs, 10m30s max duration (incl. graceful stop):
              * submit_chat: 5000 iterations shared among 40 VUs (maxDuration: 10m0s, exec: simulate_stream, gracefulStop: 30s)



  █ THRESHOLDS

    http_req_duration{scenario:simulate_stream}
    ✓ 'p(95)<3000' p(95)=0s

    http_req_failed{scenario:simulate_stream}
    ✓ 'rate<0.01' rate=0.00%


  █ TOTAL RESULTS

    HTTP
    http_req_duration................: avg=1.86ms   min=588.98µs med=1.65ms   max=49.19ms p(90)=2.67ms p(95)=3.28ms
      { expected_response:true }.....: avg=1.86ms   min=588.98µs med=1.65ms   max=49.19ms p(90)=2.67ms p(95)=3.28ms
      { scenario:simulate_stream }...: avg=0s       min=0s       med=0s       max=0s      p(90)=0s     p(95)=0s
    http_req_failed..................: 0.00%  0 out of 30267
      { scenario:simulate_stream }...: 0.00%  0 out of 0
    http_reqs........................: 30267  333.877281/s

    EXECUTION
    iteration_duration...............: avg=720.64ms min=403.49ms med=715.11ms max=1.06s   p(90)=1.02s  p(95)=1.02s
    iterations.......................: 5000   55.155331/s
    vus..............................: 26     min=26         max=40
    vus_max..........................: 40     min=40         max=40

    NETWORK
    data_received....................: 11 MB  126 kB/s
    data_sent........................: 7.5 MB 82 kB/s




running (01m30.7s), 00/40 VUs, 5000 complete and 0 interrupted iterations
submit_chat ✓ [=================================] 40 VUs  01m30.7s/10m0s  5000/5000 shared iters
```

The pipeline ingenstion endpoint `submit_job` was given the following SLOs: response $p99 < 15ms$, success rate $>=99\%$ under load. With 40 virtual users simultaneously submitting requests constantly, our pipeline is able to achieve this over a local network. We attribute this to performant load balancing by caddy to replicated ingestion endpoints, along with the use of RabbitMQ to buffer jobs for the pipeline. The full ingestion to elastic search took approximately 15 minutes.