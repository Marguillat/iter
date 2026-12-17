# ITER 
## Contexte
Iter est un passport produit numérique en relation avec l'article [1781 de l'ESPR](https://eur-lex.europa.eu/eli/reg/2024/1781/oj/eng).
Dans sa version brut il permet d'accéder aux passe-port produit d'articles où sont affichés des données tel que la **provenance des matières premières**, l'**origine des fournisseurs**, des liens vers des informations de **réparabilité** etc.
## Installation
### Local
Le lancement de l'application se fait en local avec docker:
```bash
git clone git@github.com:Marguillat/iter.git
cd iter
# Local-only example credentials; do not reuse them in production.
cp .env.example .env
# La stack de développement (API, BDD, front) et le gateway/Prometheus
# démarrent ensemble ; seuls les ports de la machine locale sont exposés.
docker compose -f compose.yml -f gateway.compose.yml up --build
```
Le front business n'est pas démarré par défaut. Adminer est optionnel :
`docker compose -f compose.yml -f gateway.compose.yml --profile tools up`.
L'API est disponible sur `http://localhost:80`, le front sur
`http://localhost:8080` et le gateway sur `http://localhost:8081`.

### Benchmarks k6
Après avoir démarré la stack locale, choisir un profil :

```bash
# Contrôles de composants et parcours E2E
k6 run k6/benchmark.js

# Charge réaliste : montée progressive à 5 utilisateurs, puis palier
k6 run k6/load.js

# Stress : montée progressive jusqu'à 150 utilisateurs
k6 run k6/stress.js
```

Les profils de charge et de stress simulent une visite de la liste des produits,
l'ouverture d'une page passeport et la lecture du passeport via le gateway,
avec des pauses variables entre les actions. Le profil de stress n'impose pas
de seuil de réussite, afin de faire apparaître la capacité maximale et les
réponses de limitation de débit. Le GTIN de test par défaut est
`884993074531`. Les URL et le profil sont configurables avec `API_URL`,
`FRONT_URL`, `GATEWAY_URL`, `GTIN`, `K6_DURATION`, `COMPONENT_VUS` et
`E2E_VUS` en les passant à k6 avec `-e`. Le profil de charge accepte aussi
`LOAD_PEAK_VUS`, `LOAD_RAMP_DURATION`, `LOAD_HOLD_DURATION` et
`LOAD_RAMP_DOWN_DURATION`.

### CI et déploiement
- Les pull requests et pushes sur `main` valident les deux Compose, lancent
  les tests Go (race detector), `go vet`, `govulncheck` et les benchmarks k6
  composant/E2E plus un smoke test de charge. Le scénario de stress est validé
  par `k6 inspect` pour ne pas imposer une forte charge à chaque pull request.
  Le workflow exécute aussi lint/typecheck/audit/build des fronts ouvert et
  business. Les tests Go et front génèrent leurs rapports de couverture, qui
  sont publiés à SonarQube si `SONAR_TOKEN` et `SONAR_HOST_URL` sont définis
  dans l'environnement GitHub `API`. Créer les projets Sonar front et définir
  les variables dépôt `SONAR_OPEN_FRONT_PROJECT_KEY` et
  `SONAR_BUSINESS_FRONT_PROJECT_KEY` pour activer leurs analyses.
- Seul un push validé sur `main` publie l'image API sous le SHA du commit et
  `latest`, puis déclenche le déploiement. La protection de l'environnement
  GitHub `Production` peut exiger une approbation avant le déploiement.
- Sur le VPS, `compose.prod.yml` et `gateway.compose.yml` doivent être présents
  dans `/home/ubuntu/apps/iter`. Définir dans son fichier `.env` un
  `POSTGRES_IMAGE` approuvé et épinglé par version ou digest,
  `POSTGRESQL_PASSWORD`, `POSTGRESQL_REPLICATION_PASSWORD` et
  `ITER_DATABASE_URL` (avec les identifiants DB correspondants). Le workflow
  fournit le tag SHA d'image. Le déploiement met à jour les conteneurs sans
  arrêt préalable et conserve le volume PostgreSQL.
- Les secrets de production ne doivent jamais reprendre les valeurs de
  développement. Les ports de gateway et de Prometheus sont liés à localhost ;
  les publier vers Internet doit être fait via un reverse proxy TLS géré par
  l'infrastructure.
- Le dépôt contient actuellement la stack open API et sa base passport ;
  l'API et la base métier montrées sur le diagramme ne sont pas composées ici.
## Architecture visée:
Architecture cloud visée :

```mermaid
---
config:
  theme: neutral
  layout: dagre
  look: classic
---
flowchart LR
    n1["Open-Iter-API"] -- "READ-ONLY" --> n3["SLAVE-DB-PASSPORT"]
    n2["MAIN-DB-PASSPORT"] -- Replication --> n3
    n4["Open-Iter-FRONT"] --> n1
    n5["gateway"] --> n4 & n1 & n7["Business-Iter-FRONT"]
    n6[" "] --> n5
    n7 --> n8["Business-Iter-API"]
    n8 -- READ<br>WRITE --> n9["BUSINESS-DB"] & n2

    n1@{ shape: rounded}
    n3@{ shape: db}
    n2@{ shape: db}
    n4@{ shape: rounded}
    n5@{ shape: diam}
    n7@{ shape: rounded}
    n6@{ icon: "aws:res-amazon-sagemaker-geospatial-ml", pos: "b"}
    n8@{ shape: rounded}
    n9@{ shape: db}
     n3:::Postgre
     n2:::Postgre
     n5:::Peach
     n9:::Postgre
    classDef Peach stroke-width:1px, stroke-dasharray:none, stroke:#FBB35A, fill:#FFEFDB, color:#8F632D
    classDef Postgre stroke:#002FB0, fill:#BBDEFB, color:#002FB0
    style n2 fill:#BBDEFB,stroke:#002fb0,color:#002fb0
    style n6 stroke:#000000
```

![architecture cloud](assets/DPP-architecture.png)
### Implémentation
- [/] Base de donnée
	- [/] applicative
	- [x] passe-port
- [/] Api 
	- [x] passport ouvert
	- [/] applicative
	- [x] swagger-ui
- [/] Frontend
	- [/] Passport ouvert
	- [/] Applicatif
### ADR1
#### Contexte
Les APIs doivent être scalables et facilement déployables sur un environnement simple et léger.
#### Décision
Utilisation de **Golang** et **Fiber** comme stack de l'application api.
#### Conséquences
+ vitesse d'execution
+ concurrency
+ qu'un seul executable
- ecosystème plus limité
### ADR2
#### Contexte
La base de données doit être simple mais exetensible et gérer des types complexes et modernes.
#### Décision
Utilisation de **PostgreSQL** comme SGBR.
#### Conséquences
+ Standard de l'industrie
+ Types complexes
+ Support de la réplication maitre/esclave
+ Beaucoup d'extensions et support natif 
## Déploiement
Etapes:
1. Créer une branche : `feature/<nom-de-la-feature>`
2. Push les changements sur la branche distante
3. Créer une merge request sur la branche de l'environnement choisi : `main` , `develop` ...
4. (La MR doit être approuvée avant déploiement)
5. execution du déploiement
## Règles de contribution
Linting :
- utilisation des tabulation pour le code `Golang`
- pour les langages qui utilisent des espaces, mettre **`2`** espaces
## Runbooks

### Runbook : PostgreSQL down

#### Détection
- Connexion base de données échoue dans les logs de l'API
- Grafana : conteneur PostgreSQL absent ou en erreur
- API retourne `connection refused` ou `EOF`

#### Diagnostic
1. Vérifier l'état des conteneurs : `docker compose ps`
2. Consulter les logs PostgreSQL : `docker compose logs postgres`
3. Vérifier l'espace disque : `docker exec iter-postgres-1 df -h /var/lib/postgresql/data`
4. Vérifier les connectivité réseau : `docker compose exec api ping postgres`

#### Mitigation
- Conteneur arrêté → redémarrer : `docker compose up -d postgres`
- Seed data manquantes → relancer les migrations : `docker compose exec api ./migrate-up.sh`
- Espace disque plein → nettoyer les logs : `docker exec iter-postgres-1 vacuumdb -U postgres -d iter_db`
- Corruption DB → restaurer depuis backup : voir documentation backups
- Vérifier la santé après redémarrage : `docker compose exec api curl http://localhost:8080/health`

---

### Runbook : Erreur de déploiement

#### Détection
- GitHub Actions build échoue sur branche `main`
- Nouveau déploiement ne démarre pas ou crash immédiatement
- Logs de déploiement montrent erreur d'image ou conteneur

#### Diagnostic
1. Consulter les logs GitHub Actions sur le repository
2. Vérifier le dernier commit : `git log --oneline -n 5`
3. Vérifier les erreurs de build : `docker compose build --no-cache api` (en local)
4. Vérifier les logs du conteneur : `docker compose logs api` (pour les 50 dernières lignes : `docker compose logs --tail=50 api`)
5. Vérifier les variables d'environnement : `docker compose config` (masque les secrets)

#### Mitigation
- Erreur de linting Golang → corriger le code et repousser
- Dépendances manquantes → mettre à jour `go.mod` et `go.sum`
- Build image échouée → nettoyer les images : `docker image prune -a` et relancer
- Incompatibilité env variables → vérifier `.env` et `.env.prod`
- Rollback dernier déploiement : 
  - Identifier le dernier commit stable : `git log --oneline`
  - Revenir à ce commit : `git revert <commit-hash>` ou `git reset --hard <commit-hash>`
  - Pusher sur `main` → GitHub Actions redéploiera la version précédente
- Vérifier la santé après déploiement : `curl https://<vps-ip>/health`

## Liens utiles
- [Grafana vps](https://shorttrawler3027.grafana.net/d/manht6g/conteneurs-vps?orgId=1&from=now-12h&to=now&timezone=browser&var-container=$__all&refresh=1m)
- [Alertes grafana](https://shorttrawler3027.grafana.net/alerting/grafana/namespaces/fc86w9/groups/vps%20container/view)
- [Snyk](https://app.snyk.io/org/marguillat/projects?groupBy=targets&before&after&searchQuery=&sortBy=highest+severity&filters[Show]=&filters[Integrations]=&filters[CollectionIds]=)
- [Sonarqube](https://sonar.erwan.duchene.mds-nantes.fr/dashboard?id=Marguillat_iter-open-api_c71af3b1-3e57-4a62-8673-d1e7e0e6ccf6)
