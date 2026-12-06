# Puppet Master main manifest - site.pp
# Declares target nodes and assigns role classes

node default {
  include docker_service
  include diabetes_care_app
  include nagios_agent
}

node 'puppetmaster.local' {
  include docker_service
}

node 'agent-node.local', 'agent-node' {
  include docker_service
  include diabetes_care_app
  include nagios_agent
}
