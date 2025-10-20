## Request Limit

We use a `polinux/stress` docker image to simulate memory usage for our pods.

The request means min. 50Mi of memory will be allocated to the pod. And max will be 100Mi.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: stress-test
spec:
  containers:
  - image: polinux/stress
    name: stress-test
    command: ["stress"]
    resources:
      requests:
        memory: "50Mi"
      limits:
        memory: "100Mi"
    args: ["--cpu", "1", "--vm", "1", "--vm-bytes", "150Mi", "--timeout", "10s"]
```

> Use `M` in the command; `Mi` for the container config.

The pod gets killed due to OOM.

```sh
ombalapure@Oms-MacBook-Air 07.request-limit % k get pod                    
NAME                     READY   STATUS      RESTARTS      AGE
hello-555788fcf7-5dbdc   1/1     Running     0             16h
hello-555788fcf7-cwscf   1/1     Running     0             16h
stress-test              0/1     OOMKilled   2 (29s ago)   40s
```

We can describe the pod and look for `Last State` and `Reason`.
