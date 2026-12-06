# End-to-End DevOps CI/CD Pipeline & Automated Infrastructure Management

[![CI/CD Pipeline](https://github.com/Harshit-Mehta-Dev/diabetes-care-website_puppet-integration/actions/workflows/ci.yml/badge.svg)](https://github.com/Harshit-Mehta-Dev/diabetes-care-website_puppet-integration/actions/workflows/ci.yml)
[![Node Version](https://img.shields.io/badge/Node.js-v20-brightgreen.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Ansible](https://img.shields.io/badge/Ansible-Orchestration-black.svg)](https://www.ansible.com/)
[![Puppet](https://img.shields.io/badge/Puppet-Master%20%26%20Agent-orange.svg)](https://puppet.com/)
[![Nagios](https://img.shields.io/badge/Nagios-Core%20Monitoring-darkred.svg)](https://www.nagios.org/)

An enterprise-ready, fully automated DevOps platform integrating Continuous Integration and Continuous Deployment (CI/CD), **Ansible** orchestration, **Puppet Master & Agent** declarative Infrastructure-as-Code (IaC), and **Nagios** real-time monitoring.

---

## 🏗️ Architecture & Pipeline Flow

```
+-------------------------------------------------------------+
|                     Developer Code Push                     |
|                   (GitHub Branch / Webhook)                 |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                   Trigger CI/CD Pipeline                    |
|                 (Jenkins / GitHub Actions)                  |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                    Build & Test (Maven)                     |
|                    mvn clean test package                   |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                    Containerize (Docker)                    |
|                docker build -t diabetes-care                |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|             Orchestration & Provisioning                    |
|         (Ansible Playbooks + Puppet Master & Agent)         |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                    Continuous Monitoring                    |
|               (Nagios Host & Container Checks)              |
+-------------------------------------------------------------+
```

---

## 🛠️ Technology Stack

| Category | Tool | Description |
|---|---|---|
| **Version Control** | Git & GitHub | Source code control with dedicated multi-branch structure. |
| **Build & Test** | Apache Maven / NPM | Automated dependency management, compilation, and testing. |
| **CI/CD Orchestration** | Jenkins / GitHub Actions | Pipeline automation, triggers, Docker builds, and deployment verification. |
| **Containerization** | Docker | Microservice isolation and production-ready images. |
| **IT Automation** | Ansible | Agentless playbook orchestration (`site.yml`, `deploy_app.yml`, `setup_puppet.yml`, `setup_nagios.yml`). |
| **Configuration Mgmt** | Puppet (Master & Agent) | Declarative state management, host provisioning, and container enforcement. |
| **Health & Monitoring**| Nagios Core | Real-time monitoring of host metrics, HTTP endpoints, and container uptime. |

---

## 📂 Repository Structure

```
├── .github/workflows/ci.yml        # GitHub Actions enterprise workflow
├── Jenkinsfile                      # Jenkins pipeline with Maven, Docker, Ansible, Puppet & Nagios stages
├── pom.xml                          # Apache Maven configuration & build wrapper
├── Dockerfile                       # Docker container specification
├── docker-compose.yml               # Multi-container orchestration
├── ansible/                         # Dedicated Ansible Pipeline & Playbooks
│   ├── ansible.cfg                  # Ansible runtime configuration
│   ├── inventory/hosts.ini          # Node groups (puppet_master, puppet_agents, nagios_server, app_nodes)
│   ├── playbooks/
│   │   ├── site.yml                 # Master orchestration playbook
│   │   ├── deploy_app.yml           # Application container deployment playbook
│   │   ├── setup_puppet.yml         # Puppet Master & Agent bootstrap playbook
│   │   └── setup_nagios.yml         # Nagios Core & plugin deployment playbook
│   └── roles/diabetes_app/          # Reusable application deployment role & handlers
├── puppet/                          # Puppet Master & Agent configuration
│   ├── master/puppet.conf           # Puppet Master server configuration
│   ├── agent/puppet.conf            # Puppet Agent node configuration
│   ├── puppet.conf                  # Default Puppet configuration
│   ├── manifests/site.pp            # Main manifest declaring node classes
│   └── modules/
│       ├── docker/                  # Docker daemon & dependency management
│       ├── diabetes_app/            # Declarative container lifecycle & .env provisioning
│       └── nagios_agent/            # Nagios NRPE & plugin provisioning on agents
├── nagios/                          # Nagios Core monitoring configuration
│   ├── etc/
│   │   ├── nagios.cfg               # Core configuration
│   │   └── objects/
│   │       ├── hosts.cfg            # Target node definitions
│   │       ├── services.cfg         # HTTP, Docker container, CPU & disk check services
│   │       ├── commands.cfg         # Nagios command definitions
│   │       ├── contacts.cfg         # Alert contact & group definitions
│   │       └── templates.cfg        # Host & service templates
│   └── plugins/
│       ├── check_docker.sh          # Custom Bash plugin for container health monitoring
│       └── check_http_health.sh     # Custom Bash plugin for HTTP endpoint health
└── docs/                            # Complete DevOps integration and handwritten synopsis guides
    ├── DEVOPS_INTEGRATION.md
    └── SYNOPSIS_HANDWRITTEN_GUIDE.md
```

---

## 🚀 Quickstart & Local Execution

### 1. Run with Docker
```bash
docker build -t diabetes-care-platform:latest .
docker run -d -p 1012:1012 --name diabetes-care-app diabetes-care-platform:latest
```

### 2. Run Ansible Orchestration Pipeline
```bash
cd ansible
ansible-playbook -i inventory/hosts.ini playbooks/site.yml --syntax-check
ansible-playbook -i inventory/hosts.ini playbooks/site.yml
```

### 3. Apply Puppet Master & Agent Manifests
```bash
puppet apply --modulepath=puppet/modules puppet/manifests/site.pp
```

### 4. Verify Health with Nagios Custom Plugins
```bash
bash nagios/plugins/check_docker.sh diabetes-care-app
bash nagios/plugins/check_http_health.sh localhost 1012
```

---

## 🔒 Security & Quality Assurance
- **Zero Committed Secrets:** All sensitive credentials are provided dynamically through environment variables and CI/CD secret vaults.
- **Vulnerability-Free Pipeline:** Strict dependency integrity validation and isolated container execution.
- **Clean Git History:** Sanitized repository structure free of hardcoded tokens or credentials.
