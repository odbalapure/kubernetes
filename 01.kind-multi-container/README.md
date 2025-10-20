## Cluster operations using KinD

```sh
# Creating a cluster
kind create cluster --name first-cluster

# Switching context
# `--context` does not acutally switch the context
kubectl cluster-info --context kind-first-cluster
# NOTE: To actually switch use `use-context`
kubectl config use-context kind-mulit-node

# Listing nodes in the cluster
-MacBook-Air ~ % kubectl get nodes
NAME                          STATUS   ROLES           AGE     VERSION
first-cluster-control-plane   Ready    control-plane   6m13s   v1.34.0

# Accesssing manifest files
# cd /etc/kubernetes/manifests
# ls
etcd.yaml  kube-apiserver.yamlkube-controller-manager.yaml  kube-scheduler.yaml

# Creating a cluster out of a config i.e. yaml file
Creating cluster using a config file
ombalapure@Oms-MacBook-Air kind-multi-container % kind create cluster --name mulit-node --config=config.yml
Creating cluster "mulit-node" ...
Creating cluster "mulit-node" ...
 ✓ Ensuring node image (kindest/node:v1.34.0) 🖼
 ✓ Preparing nodes 📦 📦 📦  
 ✓ Writing configuration 📜 
 ✓ Starting control-plane 🕹️ 
 ✓ Installing CNI 🔌 
 ✓ Installing StorageClass 💾 
 ✓ Joining worker nodes 🚜 
Set kubectl context to "kind-mulit-node"
You can now use your cluster with:

kubectl cluster-info --context kind-mulit-node

Not sure what to do next? 😅  Check out https://kind.sigs.k8s.io/docs/user/quick-start/

# Listing nodes
ombalapure@Oms-MacBook-Air kind-multi-container % kubectl get nodes
NAME                       STATUS   ROLES           AGE   VERSION
mulit-node-control-plane   Ready    control-plane   73s   v1.34.0
mulit-node-worker          Ready    <none>          58s   v1.34.0
mulit-node-worker2         Ready    <none>          58s   v1.34.0

# List all kind clusters
kind-multi-container % kind get clusters
first-cluster
mulit-node

# List all context
kubectl config get-contexts

# Switching context using kubectl
# KinD will have `kind` suffix to the context name
ombalapure@Oms-MacBook-Air kind-multi-container % kubectl cluster-info --context kind-mulit-node
Kubernetes control plane is running at https://127.0.0.1:51262
CoreDNS is running at https://127.0.0.1:51262/api/v1/namespaces/kube-system/services/kube-dns:dns/proxy

# NOTE: To further debug and diagnose cluster problems, use 'kubectl cluster-info dump'.

kubectl config use-context kind-mulit-node
Switched to context "kind-mulit-node".

NOTE: Sets it as default context unless its changed

# Delete cluster
# NOTE: No need for `kind` suffix to delete a cluster
ombalapure@Oms-MacBook-Air kind-multi-container % kind delete cluster --name first-cluster
Deleting cluster "first-cluster" ...

# List pods with more details
kubectl get pods

# We can check for more details using `-o wide`:
kubectl get pods -o wide

# List pods using labels
ombalapure@Oms-MacBook-Air pod % kubectl get pod --show-labels
NAME             READY   STATUS    RESTARTS   AGE     LABELS
nginx-pod        1/1     Running   0          56m     run=nginx-pod
nginx-pod-2      1/1     Running   0          54m     env=test
nginx-pod-3      1/1     Running   0          5m17s   run=nginx-3
nginx-pod-demo   1/1     Running   0          56m     run=nginx-pod-demo

# Enter a pod
ombalapure@Oms-MacBook-Air pod % kubectl exec -it nginx-pod-3 -- sh

# Deleting pod
kubectl delete pod nginx-pod-2 nginx-pod-3

# Working with `minikube`
minikube start
# Specifying no. of nodes
minikube start --nodes 3
minikube status
minikube update-context
minikube stop
```
