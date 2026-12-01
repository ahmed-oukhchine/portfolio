import {
    FiActivity,
    FiBox,
    FiCode,
    FiCommand,
    FiCrosshair,
    FiEye,
    FiGitBranch,
    FiLayers,
    FiMonitor,
    FiPackage,
    FiRadio,
    FiSearch,
    FiSend,
    FiServer,
    FiShare2,
    FiShield,
    FiTerminal,
    FiTool,
    FiWifi,
    FiZap,
} from 'react-icons/fi'

/*
 * Skills come from the CV (see PROJECT_STATUS.md, Phase 0) and are cross-checked
 * with the portfolio deck. No proficiency levels or percentages are stored on purpose.
 *
 * Each item has either a literal `name` (product names are not translated) or a
 * `nameKey` for descriptive terms that need EN/FR copy.
 */
export const skillCategories = [
    {
        id: 'networkMonitoring',
        icon: FiActivity,
        items: [
            { id: 'icmp', name: 'ICMP', icon: FiRadio },
            { id: 'snmp', name: 'SNMP', icon: FiServer },
            { id: 'availability', nameKey: 'arsenal.items.availability', icon: FiWifi },
            { id: 'topology', nameKey: 'arsenal.items.topology', icon: FiShare2 },
        ],
    },
    {
        id: 'cybersecurity',
        icon: FiShield,
        items: [
            { id: 'kali', name: 'Kali Linux', icon: FiCommand },
            { id: 'nmap', name: 'Nmap', icon: FiSearch },
            { id: 'metasploit', name: 'Metasploit', icon: FiCrosshair },
            { id: 'wireshark', name: 'Wireshark', icon: FiEye },
            { id: 'zap', name: 'OWASP ZAP', icon: FiZap },
        ],
    },
    {
        id: 'languages',
        icon: FiCode,
        items: [
            { id: 'javascript', name: 'JavaScript', icon: FiCode },
            { id: 'python', name: 'Python', icon: FiCode },
            { id: 'java', name: 'Java', icon: FiCode },
            { id: 'php', name: 'PHP', icon: FiCode },
        ],
    },
    {
        id: 'frameworks',
        icon: FiLayers,
        items: [
            { id: 'react', name: 'React.js', icon: FiLayers },
            { id: 'node', name: 'Node.js', icon: FiBox },
            { id: 'express', name: 'Express.js', icon: FiPackage },
            { id: 'laravel', name: 'Laravel', icon: FiLayers },
        ],
    },
    {
        id: 'tools',
        icon: FiTool,
        items: [
            { id: 'git', name: 'Git / GitHub', icon: FiGitBranch },
            { id: 'docker', name: 'Docker', icon: FiBox },
            { id: 'postman', name: 'Postman', icon: FiSend },
            { id: 'windowsServer', name: 'Windows Server', icon: FiMonitor },
            { id: 'linux', name: 'Linux', icon: FiTerminal },
        ],
    },
]
