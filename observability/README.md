# Container Monitoring

Ovaj setup pokriva deo zadatka za metrike kontejnera:

- iskorišćenost CPU-a
- potrošnju RAM memorije
- upotrebu fajl sistema
- protok mrežnog saobraćaja

## Komponente

- `cAdvisor` prikuplja metrike Docker kontejnera
- `Prometheus` periodično scrape-uje metrike sa `cAdvisor`
- `Grafana` automatski dobija Prometheus datasource i dashboard

## Pokretanje

Iz korena projekta:

```powershell
docker compose up -d
```

## Adrese

- Grafana: `http://localhost:3000`
- Prometheus: `http://localhost:9091`
- cAdvisor: `http://localhost:8081`

## Grafana

Prijava:

- korisničko ime: `admin`
- lozinka: `admin`

Dashboard se automatski pojavljuje u folderu `SOA Monitoring` pod nazivom `SOA Container Metrics`.

## Šta pokazati na odbrani

Na dashboardu su spremni grafici za:

- CPU Usage by Container Service
- Memory Usage by Container Service
- Filesystem Usage by Container Service
- Network Receive Throughput
- Network Transmit Throughput

Za metrike se koriste Docker Compose service nazivi, pa se jasno vide servisi kao što su:

- `blogs-service`
- `stakeholders-service`
- `tour-service`
- `followers-service`
- baze i pomoćni servisi
