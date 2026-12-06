# Class: nagios_agent
# Configures Nagios NRPE / monitoring plugins on Puppet Agent nodes
class nagios_agent {
  $nrpe_packages = $facts['os']['family'] ? {
    'Debian' => ['nagios-nrpe-server', 'nagios-plugins'],
    'RedHat' => ['nrpe', 'nagios-plugins-all'],
    default  => ['nagios-nrpe-server']
  }

  package { $nrpe_packages:
    ensure => installed,
  }

  service { 'nagios-nrpe-server':
    ensure     => running,
    enable     => true,
    hasstatus  => true,
    hasrestart => true,
    require    => Package[$nrpe_packages],
  }
}
