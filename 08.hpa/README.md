## Metric server

Metric server is deployed as Pods, its not a standalone process outside K8S -- it lives entirely as Pods inside the cluster:

- Its a logical server
- It runs as one or more Pods in the cluster

Its not enabled by default; we need to enable it by default:

> minikube addons enable metrics-server

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k get pods -A
NAMESPACE     NAME                               READY   STATUS    RESTARTS      AGE
# ...
kube-system   metrics-server-85b7d694d7-9zjxx    1/1     Running   0             118s
# ...
```

We can see the logs for the metric server using:

> k logs metrics-server-85b7d694d7-9zjxx -n=kube-system

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k logs metrics-server-85b7d694d7-9zjxx -n=kube-system
I1019 06:25:39.409548       1 serving.go:380] Generated self-signed cert (/tmp/apiserver.crt, /tmp/apiserver.key)
I1019 06:25:39.931817       1 handler.go:288] Adding GroupVersion metrics.k8s.io v1beta1 to ResourceManager
I1019 06:25:40.039251       1 requestheader_controller.go:180] Starting RequestHeaderAuthRequestController
I1019 06:25:40.039262       1 configmap_cafile_content.go:205] "Starting controller" name="client-ca::kube-system::extension-apiserver-authenticatio
```

### Inspect nodes/pods

After enabling the metrics server, we can see the metrics for nodes and pods:

```sh
ombalapure@Oms-MacBook-Air 08.hpa % kubectl top nodes
NAME           CPU(cores)   CPU(%)   MEMORY(bytes)   MEMORY(%)   
minikube       117m         1%       1058Mi          26%         
minikube-m02   32m          0%       321Mi           8%          
minikube-m03   41m          0%       370Mi           9%          
ombalapure@Oms-MacBook-Air 08.hpa % 
ombalapure@Oms-MacBook-Air 08.hpa % 
ombalapure@Oms-MacBook-Air 08.hpa % 
ombalapure@Oms-MacBook-Air 08.hpa % kubectl top pods 
NAME                     CPU(cores)   MEMORY(bytes)   
hello-555788fcf7-5dbdc   1m           19Mi            
hello-555788fcf7-cwscf   1m           25Mi            
```

### Create HPA object

Mention the min & max no. of pods and cpu percentage.

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k autoscale deploy hello --min=1 --max=3 --cpu-perce
nt=15
Flag --cpu-percent has been deprecated, Use --cpu with percentage or resource quantity format (e.g., '70%' for utilization or '500m' for milliCPU).
horizontalpodautoscaler.autoscaling/hello autoscaled
ombalapure@Oms-MacBook-Air
ombalapure@Oms-MacBook-Air
ombalapure@Oms-MacBook-Air 08.hpa % k get hpa
NAME    REFERENCE          TARGETS       MINPODS   MAXPODS   REPLICAS   AGE
hello   Deployment/hello   cpu: 1%/15%   1         3         2          22s
```

This will create an `HPA` object.

### Auto scaling pods

Simulate load by hitting/polling the `/` endpoint using

```sh
ombalapure@Oms-MacBook-Air 08.hpa % while sleep 0.01
do
curl localhost:8080
done
```

Once the 15% CPU limit is crossed, the no. of pods increase to 3

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k get hpa hello
NAME    REFERENCE          TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
hello   Deployment/hello   cpu: 38%/15%   1         3         1          11m
```

Inspect the HPA `Events`

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k describe hpa hello
# ...
# ...
Events:
  Type    Reason             Age    From                       Message
  ----    ------             ----   ----                       -------
  Normal  SuccessfulRescale  10m    horizontal-pod-autoscaler  New size: 1; reason: All metrics below target
  Normal  SuccessfulRescale  4m16s  horizontal-pod-autoscaler  New size: 3; reason: cpu resource utilization (percentage of request) above target
```

Once the load is reduced to less than 15%, the 2 newly created pods are destroyed/removed

```sh
ombalapure@Oms-MacBook-Air 08.hpa % k get pods                             
NAME                    READY   STATUS    RESTARTS   AGE
hello-d59f8f744-bck2j   1/1     Running   0          4h37m
```
