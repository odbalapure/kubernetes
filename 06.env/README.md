## Environment variables, config map, secret

### Listing env from a pod

Use the `printenv` command to list the env variables of a pod.

```sh
# Listing the env. of a pod
# We can do the same on a linux/unix machine
ombalapure@Oms-MacBook-Air kubernetes % k exec -it hello-769b7644f8-l7mgm -- printenv
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
HOSTNAME=hello-769b7644f8-l7mgm
TERM=xterm
APP_NAME=K8s
KUBERNETES_PORT_443_TCP_ADDR=10.96.0.1
KUBERNETES_SERVICE_HOST=10.96.0.1
KUBERNETES_SERVICE_PORT=443
KUBERNETES_SERVICE_PORT_HTTPS=443
KUBERNETES_PORT=tcp://10.96.0.1:443
KUBERNETES_PORT_443_TCP=tcp://10.96.0.1:443
KUBERNETES_PORT_443_TCP_PROTO=tcp
KUBERNETES_PORT_443_TCP_PORT=443
NODE_VERSION=22.20.0
YARN_VERSION=1.22.22
PORT=3000
HOME=/root
```

### Config Map

| Concept                          | What it is                                                                                          | Scope                             |
| -------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------- |
| **ConfigMap**                    | A Kubernetes *object* that stores non-confidential configuration data (key-value pairs, JSON, etc.) | Cluster-level resource            |
| **Environment variable (`env`)** | A *container-level setting* that defines environment variables for the process inside the container | Pod/container-level configuration |

### Create config map using command

Collection of multiple `env` variables that can be referenced

```sh
ombalapure@Oms-MacBook-Air 06.env % k create cm first-cm --from-literal=first=om --from-literal=second=balapure
configmap/first-cm created
ombalapure@Oms-MacBook-Air 06.env % k get cm
NAME               DATA   AGE
first-cm           2      5s
kube-root-ca.crt   1      2d19h
```

Seeing the config map

```sh
ombalapure@Oms-MacBook-Air 06.env % k describe cm first-cm
Name:         first-cm
Namespace:    default
Labels:       <none>
Annotations:  <none>

Data
====
first:
----
om

second:
----
balapure


BinaryData
====

Events:  <none>
```

### Create config map using yaml

This is what config map looks like

```yaml
apiVersion: v1
data:
  first: om
  second: balapure
kind: ConfigMap
metadata:
  name: first-cm
```

We can now reference them for a conatiner:

```yaml
env:
    - name: FIRST_NAME
    valueFrom:
        configMapKeyRef:
        name: first-cm
        key: first
    - name: LAST_NAME
    valueFrom:
        configMapKeyRef:
        name: first-cm
        key: second
```

This is problematic if there tens of env variables. We can reference a config-map object entirely: 

```yaml
envFrom:
  - configMapRef:
      name: first-cm
```

## Secrets

Type of secrets:
- opqaue/generic (key value)
- basic (user password)
- ssh
- tls certificate
- docker registry
- k8s tkoen

**NOTE**: Secrets are not encrypted, they are encoded.

### Creating an opaque/generic secret

> kubectl create secret generic first-secret --from-literal=password=secret

NOTE: `describe` won't print the secrets, we need to use `get` + `-o yaml` to print them.

### Create docker secret

Add docker password

```sh
ombalapure@Oms-MacBook-Air 06.env % k create secret docker-registry first-docker-secret \
> --docker-email=ombalapure7@gmail.com \
> --docker-username=ombalapure \
> --docker-password=<docker-personal-token> \
> --docker-server=https://index.docker.io/v2/
secret/first-docker-secret created
```

### Using secrets in a deployment/pod

```yaml
spec:
  containers:
  - image: ombalapure/hello-app-secret:v1
    imagePullPolicy: Always
    name: hello-app
    envFrom:
      - configMapRef:
          name: first-cm
    ports:
    - containerPort: 3000
  imagePullSecrets:
      - name: first-docker-secret
```
