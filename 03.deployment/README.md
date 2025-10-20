## Creating deployments

### Creating a deployment

Create a deployment using the cluster name i.e. `nginx-multi-pod-demo`

> kubectl create deploy nginx-multi-pod-demo --image=nginx --replicas=3

This will create 3 more pod

> kubectl get pods

NAME                                    READY   STATUS    RESTARTS   AGE
nginx-multi-pod-demo                    1/1     Running   0          84m
nginx-multi-pod-demo-85d4686bb8-6s7x8   1/1     Running   0          15s
nginx-multi-pod-demo-85d4686bb8-fvg99   1/1     Running   0          15s
nginx-multi-pod-demo-85d4686bb8-xlgm2   1/1     Running   0          15s

**NOTE**: Kubernetes will create pods after we delete one or all of them. It will maintain 3 pods in the cluster.

### Get list of deployments

> ombalapure@Oms-MacBook-Air pod % kubectl get deployments
NAME                   READY   UP-TO-DATE   AVAILABLE   AGE
nginx-multi-pod-demo   3/3     3            3           2m43s

**NOTE**: If we delete one of the pods using `kubectl delete pod <pod-name>`, another pod will start. The deployment controller ensures that the deployment has 3 replicas.

### Describe a deployment

We can `describe` on a deployment, as we do with a pod:

> kubectl describe deploy <deployment-name>

### Scaling deployment

If the cluster had 1 node, we can scale it using this `scale` command:

> ombalapure@Oms-MacBook-Air pod % kubectl scale deployment nginx-multi-pod-demo --replicas=2
deployment.apps/nginx-multi-pod-demo scaled

### Edit deployments

We can edit the config using, we can edit the `yaml` config, eg: change the replicas to `4`.

> ombalapure@Oms-MacBook-Air pod % kubectl edit deploy nginx-multi-pod-demo                 
deployment.apps/nginx-multi-pod-demo edited

This will update the `Events` as follows:

```sh
Events:
  Type    Reason             Age    From                   Message
  ----    ------             ----   ----                   -------
  Normal  ScalingReplicaSet  9m32s  deployment-controller  Scaled up replica set nginx-multi-pod-demo-85d4686bb8 from 0 to 3
  Normal  ScalingReplicaSet  2m51s  deployment-controller  Scaled down replica set nginx-multi-pod-demo-85d4686bb8 from 3 to 2
  Normal  ScalingReplicaSet  83s    deployment-controller  Scaled up replica set nginx-multi-pod-demo-85d4686bb8 from 2 to 4
```

### Create dry run replica

> kubectl create deploy sample --image=nginx --dry-run=client -o yaml > deploy.yaml

This will create a `deployment.yaml` file

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  creationTimestamp: null
  labels:
    app: sample
  name: sample
spec:
  replicas: 1
  selector:
    matchLabels:
      app: sample
  strategy: {}
  template:
    metadata:
      creationTimestamp: null
      labels:
        app: sample
    spec:
      containers:
      - image: nginx
        name: nginx
        resources: {}
status: {}
```

Metadata:
- `metadata.name` = “What is this object’s name?”
- `metadata.labels.app` = “What group (or application) does this object belong to?”

Selector:
- `spec.selector.matchLabels` = “Which Pods do I care about?”
- `spec.template.metadata.labels` = “These are the labels my Pods get.”

Now we can change the app/name from `sample` to `nginx-deploy`. And do `kubectl apply -f deploy.yaml`; creates a deployment with 1 pod.

**NOTE**:
- If no `replicas` mentioned in the command; it defaults to `1`.
- The `apps` in the `apps/v1` is the GROUP.

### Restart deploy

This kills all pods one by one, spins up fresh ones with same config and same image. Ensure they are clean and healthy.

> kubectl rollout restart deploy nginx-deploy

NOTE: This will update `kubectl.kubernetes.io/restartedAt` field.

### Rollout history

```bash
ombalapure@Oms-MacBook-Air 03.deployment % kubectl rollout history deploy
deployment.apps/nginx-deploy 
REVISION  CHANGE-CAUSE
1         <none>
2         <none>
3         <none>
```

We can an undo `rollout` as well

```bash
ombalapure@Oms-MacBook-Air 03.deployment % kubectl rollout undo deploy nginx-deploy
deployment.apps/nginx-deploy rolled back
ombalapure@Oms-MacBook-Air 03.deployment % kubectl rollout history deploy          
deployment.apps/nginx-deploy 
REVISION  CHANGE-CAUSE
1         <none>
3         <none>
4         <none>
```

#### Apply V Rollout

| Action                                  | Use case                                                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `kubectl apply -f deploy.yaml`          | You **changed the Pod template** (image, env, resources, etc.)                                                 |
| `kubectl rollout restart deploy <name>` | You want to **force a restart** without changing the YAML (ConfigMap updates, cluster issues, troubleshooting) |


**NOTE**: `rollout` cannot revert replica change -- only pod template changes. We must manually edit the YAML.
