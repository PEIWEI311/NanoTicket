# AWS Deployment Plan (MVP)

## Target Architecture
- **Compute:** AWS ECS Fargate service running backend container
- **Networking:** VPC with public ALB, private subnets for ECS tasks
- **Database:** Amazon RDS for PostgreSQL (db.t4g.medium)
- **Cache:** Amazon ElastiCache Redis (cache.t3.small)
- **Observability:** CloudWatch logs, OpenTelemetry exporter (future), Prometheus/Grafana via Amazon Managed Service for Prometheus (optional)

## Deployment Workflow
1. GitHub Actions pipeline builds & tests code
2. Docker image pushed to Amazon ECR
3. Terraform/CloudFormation provisions ECS service, ALB, RDS, ElastiCache
4. GH Actions step updates ECS service with new task definition
5. Smoke test hits `/v1/healthz`
6. Manual approval gate for production

## Required AWS Resources
- ECR repository `nanoticket/api`
- IAM role for GH Actions (`ecs-deploy-role`)
- ECS Cluster + Fargate service with desiredCount=2
- Application Load Balancer + target group
- Secrets Manager entries for `POSTGRES_URL`, `REDIS_URL`, `STRIPE_SECRET`

## Environment Variables
- Provided via ECS task definition referencing Secrets Manager and SSM Parameter Store

## Rollback Strategy
- ECS keeps previous task definition revisions; rollback by re-deploying earlier revision
- Database migrations executed in separate GH Actions step before ECS deploy

## Iteration Path
- Iteration 2: Add canary or blue/green deployments via AWS CodeDeploy
- Iteration 3: Multi-region failover and Redis cluster mode
