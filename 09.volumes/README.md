## Volumes

A volume is basically a directory with some data in it.

Volumes in K8S:
- emptyDir: Are ephermal; used for cache/scratch/temporary data space (for short term computing/intermediate steps)
- hostPath: Is a persistent storage

Syntax:
- `spec.volumes`: specify the volume
- `spec.containers.volumeMounts`: where to mount the volume into container

## Create a mount

```yaml
containers:
- name: nginx
    image: nginx:latest
    volumeMounts:
    - name: nginx-storage
    mountPath: /usr/share/nginx/html
    ports:
    - containerPort: 80
```

Inspect volumes using `describe`

```yaml
Volumes:
  nginx-storage:
    Type:       EmptyDir (a temporary directory that shares a pod's lifetime)
    Medium:     
    SizeLimit:  <unset>
```

## Persistent volume

To persist data we need persistent volume claim in a pod. We create PVC (persistent volume claim) that bounds to a PV (persistent volume). This is a cluster level storage.

There are access modes, how a PV can be mounter and accessed by containers:
- ReadWriteOnce
- ReadOnlyMany
- ReadWriteMany

> The access modes of the PVC and PV must be same.

## Reclaim policy

What happens to the PV when its associated PVC is deleted:
- Retain: PV remains
- Delete: PV is also deleted
- Recycled (deprecated)

## Creating a PV

First we need to create *mount path*. First we need to SSH to a node:

```sh
minikube ssh -n=minikube-m02
```

Then create a `yaml` file:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: first-pv
spec:
  storageClassName: standard
  capacity:
    storage: 1Gi
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: "/mnt/dir"
```

This PV will be retained, after a PVC is deleted.

```sh
ombalapure@Oms-MacBook-Air 10.volumes % k get sc
NAME                 PROVISIONER                RECLAIMPOLICY   VOLUMEBINDINGMODE   ALLOWVOLUMEEXPANSION   AGE
standard (default)   k8s.io/minikube-hostpath   Delete          Immediate           false                  4d19h

ombalapure@Oms-MacBook-Air 10.volumes % k get pv
NAME       CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS      CLAIM   STORAGECLASS   VOLUMEATTRIBUTESCLASS   REASON   AGE
first-pv   1Gi        RWO            Retain           Available           standard       <unset>                          95s
```

## Creating a PVC

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: first-pvc
spec:
  resources:
    requests:
      storage: 500Mi
  accessModes:
    - ReadWriteOnce
  storageClassName: standard
```

Now apply this file

```sh
ombalapure@Oms-MacBook-Air 10.volumes % k get pvc
NAME        STATUS   VOLUME     CAPACITY   ACCESS MODES   STORAGECLASS   VOLUMEATTRIBUTESCLASS   AGE
first-pvc   Bound    first-pv   1Gi        RWO            standard       <unset>                 5s
```

Even if we delete the pod, the files will still persist under `/usr/share/nginx/html`.
