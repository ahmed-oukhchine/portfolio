import { FiHardDrive, FiMonitor, FiRadio, FiServer, FiWifi } from 'react-icons/fi'

/*
 * SIREN content is limited to what the CV and the portfolio deck confirm:
 * a 2-month capstone, ICMP/SNMP availability tracking and automated failure alerts.
 * Everything else is an explicit placeholder (see PROJECT_STATUS.md, Phase 5A).
 *
 * The topology devices below are an ILLUSTRATION of the concept, not SIREN's real inventory.
 * x / y are percentages inside the topology canvas.
 */
export const sirenDevices = [
  { id: 'router', x: 50, y: 11, icon: FiRadio },
  { id: 'switch', x: 88, y: 42, icon: FiServer },
  { id: 'server', x: 76, y: 86, icon: FiHardDrive },
  { id: 'accessPoint', x: 24, y: 86, icon: FiWifi },
  { id: 'workstation', x: 12, y: 42, icon: FiMonitor },
]
