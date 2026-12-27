# Brew & Bean Kubernetes deployment

This assignment runs Brew & Bean in a local Minikube cluster using four Kubernetes Deployments: `web`, `api`, `mongo`, and `order-worker`.

## Build and load local images

From the project root, build the app images with Docker Compose:

```powershell
docker compose build web api
minikube image load brewandbean-web:local
minikube image load brewandbean-api:local
minikube image load mongo:7
```

## Deploy to Minikube

```powershell
kubectl apply -k k8s
kubectl rollout status deployment/mongo -n brewandbean
kubectl rollout status deployment/api -n brewandbean
kubectl rollout status deployment/order-worker -n brewandbean
kubectl rollout status deployment/web -n brewandbean
```

Check the Kubernetes resources:

```powershell
kubectl get deployments,pods,services,pvc,hpa -n brewandbean
```

Open the site with Minikube’s service helper:

```powershell
minikube service web -n brewandbean
```

The site uses Nginx to proxy `/api` requests to the API Service. Pickup orders are inserted with `pending` status. The `order-worker` Deployment polls MongoDB and marks them `accepted`.

Enable metrics for the HorizontalPodAutoscalers:

```powershell
minikube addons enable metrics-server
```

## Kubernetes concepts demonstrated

- Namespace and labels/selectors
- Four Deployments, ReplicaSets, replicas, and rolling updates
- ClusterIP and NodePort Services
- ConfigMap and Secret configuration
- PersistentVolumeClaim for MongoDB
- Readiness, liveness, and startup probes
- CPU and memory requests and limits
- HorizontalPodAutoscalers for web and API
- Kustomize manifest organization

The local demo Secret uses a sample password. Replace it before using this configuration outside a local assignment cluster.
