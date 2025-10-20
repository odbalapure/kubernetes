## Service 

A service will expose the pods. With a service - each pod can have their own virutal IP but `ClusterIP` service slaps one virtual IP and port to access and route traffic to multiple pods?

This is a sample service

```yaml
apiVersion: v1
kind: Service
metadata:
  # Name of the service
  name: nginx-clusterip
spec:
  selector:
    # Name of the deployment
    app: nginx-deploy
  ports:
    - protocol: TCP
      # Target port
      port: 80
```

```sh
# Get pod details
ombalapure@Oms-MacBook-Air 04.service % kubectl get pods -o wide     
NAME                           READY   STATUS    RESTARTS   AGE     IP           NODE                       NOMINATED NODE   READINESS GATES
nginx-deploy-69f6dc8b6-7jjsn   1/1     Running   0          6m43s   10.244.0.5   nginx-demo-control-plane   <none>           <none>
nginx-deploy-69f6dc8b6-bxvr9   1/1     Running   0          6m43s   10.244.0.7   nginx-demo-control-plane   <none>           <none>
nginx-deploy-69f6dc8b6-ctppm   1/1     Running   0          6m43s   10.244.0.6   nginx-demo-control-plane   <none>           <none>
nginx-deploy-69f6dc8b6-rdbwf   1/1     Running   0          6m43s   10.244.0.8   nginx-demo-control-plane   <none>           <none>

# NOTE: We can curl the IP but this will fail, couldn't connect to server
curl: (7) Failed to connect to localhost port 80 after 0 ms: Couldn't connect to server
ombalapure@Oms-MacBook-Air 04.service % 
ombalapure@Oms-MacBook-Air 04.service % kubectl expose deploy nginx-deploy --port=80
service/nginx-deploy exposed
ombalapure@Oms-MacBook-Air 04.service % kubectl get svc
NAME           TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)   AGE
kubernetes     ClusterIP   10.96.0.1       <none>        443/TCP   11m
nginx-deploy   ClusterIP   10.96.165.228   <none>        80/TCP    4s
```

To check if the pods can be access, check for the Endpoints

```sh
ombalapure@Oms-MacBook-Air 04.service % kubectl describe svc nginx-deploy
Name:                     nginx-deploy
Namespace:                default
Labels:                   app=nginx-deploy
Annotations:              <none>
Selector:                 app=nginx-deploy
Type:                     ClusterIP
IP Family Policy:         SingleStack
IP Families:              IPv4
IP:                       10.96.165.228
IPs:                      10.96.165.228
Port:                     <unset>  80/TCP
TargetPort:               80/TCP
Endpoints:                10.244.0.5:80,10.244.0.7:80,10.244.0.6:80 + 1 more...
Session Affinity:         None
Internal Traffic Policy:  Cluster
Events:                   <none>
```

### Type of service

ClusterIP
- Stable virtual IP inside the cluster.
- Fronts a set of Pods, handles load balancing.
- Only accessible from within the cluster.

> Eg: `ClusterIP` is private and used so that a client is not able to directly access the pods like database or backend? So `ClusterIP` not only provides a port but an IP as well.

NodePort
- Opens a port on every node.
- Routes traffic to the ClusterIP, which then distributes it to Pods.
- Makes a service reachable from outside the cluster at <NodeIP>:<NodePort>.

LoadBalancer
- Cloud-managed public IP (if your cluster is in AWS, GCP, Azure, etc.).
- Sends traffic to the NodePort, which forwards it to ClusterIP, and finally to Pods.
- Optional — used for exposing services to the internet.

```
   External Client
           │
   ┌───────▼───────┐
   │ LoadBalancer  │  <-- Cloud-provided public IP (optional)
   └───────┬───────┘
           │
   ┌───────▼─────────┐
   │ NodePort        │  <-- Port open on each Node
   └───────┬─────────┘
           │
   ┌───────▼─────────┐
   │ ClusterIP       │  <-- Internal virtual IP, stable entry point
   └───────┬─────────┘
           │
  ┌────────┼────────┐
  ▼        ▼        ▼
 Pod1     Pod2     Pod3
 (IPs)   (IPs)    (IPs)
```

### Creating ClusterIP imperatively

ombalapure@Oms-MacBook-Air 04.service % kubectl expose deploy nginx-deploy --port=80
service/nginx-deploy exposed
ombalapure@Oms-MacBook-Air 04.service % kubectl get svc                             
NAME           TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes     ClusterIP   10.96.0.1      <none>        443/TCP   12m
nginx-deploy   ClusterIP   10.102.33.18   <none>        80/TCP    2s

### List services

ombalapure@Oms-MacBook-Air 04.service % minikube service list
┌─────────────┬──────────────┬──────────────┬─────┐
│  NAMESPACE  │     NAME     │ TARGET PORT  │ URL │
├─────────────┼──────────────┼──────────────┼─────┤
│ default     │ kubernetes   │ No node port │     │
│ default     │ nginx-deploy │ No node port │     │
│ kube-system │ kube-dns     │ No node port │     │
└─────────────┴──────────────┴──────────────┴─────┘

```sh
ombalapure@Oms-MacBook-Air 04.service % minikube service nginx-deploy --url
😿  service default/nginx-deploy has no node port
❗  Services [default/nginx-deploy] have type "ClusterIP" not meant to be exposed, however for local development minikube allows you to access this !
http://127.0.0.1:50185
❗  Because you are using a Docker driver on darwin, the terminal needs to be open to run it.
```

> `minikube` exposes the service directly to any program running on host OS.

## Creating ClusterIP using yaml

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-clusterip
spec:
  selector:
    app: nginx-deploy
  ports:
    - protocol: TCP
      port: 80
```

> `spec.selector.app` needs to be the same name as that of the `deployment` you created.

### Creating NodePort service using yaml

It can be created using a command as well

> kubectl expose deploy hello --type=NodePort --port=30080

This is how a `yaml` file would look like, to create a `NodePort` service.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-nodeport
spec:
  selector:
    app: nginx-deploy
  ports:
    - protocol: TCP
      port: 80
      nodePort: 30080
      targetPort: 80
  type: NodePort

```

```sh
# Listing services
ombalapure@Oms-MacBook-Air 04.service % k get svc
NAME              TYPE        CLUSTER-IP       EXTERNAL-IP   PORT(S)        AGE
kubernetes        ClusterIP   10.96.0.1        <none>        443/TCP        59m
nginx-clusterip   ClusterIP   10.110.238.254   <none>        80/TCP         22m
nginx-nodeport    NodePort    10.110.42.16     <none>        80:30080/TCP   7
```
