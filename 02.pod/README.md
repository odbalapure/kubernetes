## Creating pod using command

### Create pods

A pod can be created using a command by supplying a valid image name, in this case its `nginx`.

```sh
ombalapure@Oms-MacBook-Air pod % kubectl run --image=nginx nginx-pod
pod/nginx-pod created
ombalapure@Oms-MacBook-Air pod % kubectl get pods
NAME        READY   STATUS              RESTARTS   AGE
nginx-pod   0/1     ContainerCreating   0          5s
```

**NOTE:**
- K8s always needs a cluster to create a pod
- Use `kind` in switching context not while deleting/creating them.

### Logs

> kubectl logs nginx-pod

This a sample output:

```sh
ombalapure@Oms-MacBook-Air pod % kubectl logs nginx-pod
/docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
/docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
/docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
/docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
/docker-entrypoint.sh: Configuration complete; ready for start up
2025/10/13 09:42:37 [notice] 1#1: using the "epoll" event method
2025/10/13 09:42:37 [notice] 1#1: nginx/1.29.2
2025/10/13 09:42:37 [notice] 1#1: built by gcc 14.2.0 (Debian 14.2.0-19) 
2025/10/13 09:42:37 [notice] 1#1: OS: Linux 6.10.14-linuxkit
2025/10/13 09:42:37 [notice] 1#1: getrlimit(RLIMIT_NOFILE): 1048576:1048576
2025/10/13 09:42:37 [notice] 1#1: start worker processes
2025/10/13 09:42:37 [notice] 1#1: start worker process 33
2025/10/13 09:42:37 [notice] 1#1: start worker process 34
2025/10/13 09:42:37 [notice] 1#1: start worker process 35
2025/10/13 09:42:37 [notice] 1#1: start worker process 36
2025/10/13 09:42:37 [notice] 1#1: start worker process 37
2025/10/13 09:42:37 [notice] 1#1: start worker process 38
2025/10/13 09:42:37 [notice] 1#1: start worker process 39
2025/10/13 09:42:37 [notice] 1#1: start worker process 40
```

### Describe

Any pod, deployment, service, hpa details can be looked up by `describe` command.

No matter the object type, check the `Events` to look for failure/success steps.

```sh
kubectl describe pod nginx-pod
# OR
# kubectl describe pod/nginx-pod

Name:             nginx-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             nginx-pod-control-plane/172.19.0.2
Start Time:       Mon, 13 Oct 2025 15:12:22 +0530
Labels:           run=nginx-pod
Annotations:      <none>
Status:           Running
IP:               10.244.0.5
IPs:
  IP:  10.244.0.5
Containers:
  nginx-pod:
    Container ID:   containerd://f015c756b31ca0e37bac17cc8a8111c2f6e469bcf3ab1e8dd2f2d230db5a4fa8
    Image:          nginx
    Image ID:       docker.io/library/nginx@sha256:3b7732505933ca591ce4a6d860cb713ad96a3176b82f7979a8dfa9973486a0d6
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Mon, 13 Oct 2025 15:12:37 +0530
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-ts2n8 (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       True 
  ContainersReady             True 
  PodScheduled                True 
Volumes:
  kube-api-access-ts2n8:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    Optional:                false
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  11m   default-scheduler  Successfully assigned default/nginx-pod to nginx-pod-control-plane
  Normal  Pulling    11m   kubelet            Pulling image "nginx"
  Normal  Pulled     11m   kubelet            Successfully pulled image "nginx" in 13.981s (13.981s including waiting). Image size: 61576850 bytes.
  Normal  Created    11m   kubelet            Created container: nginx-pod
  Normal  Started    11m   kubelet            Started container nginx-pod
```

**NOTE**: When the pods are not coming up, check it using `describe` command to check which step is failing.

## Creating pod using yaml

Any `pod` yaml file has these 4 fields:

```yml
apiVersion:
kind:
metadata:
spec:
```

This is how a simple pod `yaml` file looks like:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod-2
  labels:
    env: test
spec:
  containers:
  - name: nginx
    image: nginx:latest
```

Now to create a pod using this file, use:

> kubectl create -f pod.yml

### Dry run

Dry run lets us test our command (flag, params etc.). Even a valid file won't create a cluster, pod or service.  

This will perform yaml validations and not create an actual pod. The content can be redirect to a `yaml` file.

> kubectl run nginx-pod-3 --image=nginx --dry-run=client -o yaml > pod3.yml

This generates a `yaml` as output:

```yaml
apiVersion: v1
kind: Pod
metadata:
  creationTimestamp: null
  labels:
    run: nginx-pod-3
  name: nginx-pod-3
spec:
  containers:
  - image: nginx
    name: nginx-pod-3
    resources: {}
  dnsPolicy: ClusterFirst
  restartPolicy: Always
status: {}
```

We can copy this `yaml` output to to a `.yaml` file:

> ombalapure@Oms-MacBook-Air pod % kubectl create -f pod3.yml
pod/nginx-pod-3 created

We can check for more details using `-o wide`:

> kubectl get pods -o wide

**NOTE**: wide will list the NODE, IP, READINESS GATES as well

### Edit pod details

We can edit an object whether deployment, pod, service etc.

> ombalapure@Oms-MacBook-Air pod % kubectl edit pod nginx-pod-3
pod/nginx-pod-3 edited

Now edit the yaml file in the terminal, eg: change the label to `nginx-pod-333`.
