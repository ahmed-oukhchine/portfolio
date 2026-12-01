/*
 * Case files: every project on the site. Facts come from the CV only.
 *
 * To add a project:
 *   1. add an entry here (id, type, stack, optional repo URL),
 *   2. add its copy under `soc.cases.items.<id>` in en.json and fr.json:
 *      title, meta, summary, and context / action / outcome once known.
 * Entries without `details: true` show "full case file coming soon".
 *
 * `type` is one of: monitoring, security, integrity, web.
 */
export const cases = [
    {
        id: 'siren',
        type: 'monitoring',
        featured: true,
        details: true,
        topology: true,
        stack: ['ICMP', 'SNMP', 'Email alerting', 'SLA reports', 'PDF / Excel'],
    },
    {
        id: 'banking',
        type: 'security',
        details: true,
        stack: ['Angular', 'Spring Boot', 'JWT', 'PostgreSQL', 'Nmap', 'Metasploit'],
    },
    {
        id: 'odoo',
        type: 'integrity',
        details: true,
        stack: ['Python', 'Odoo ORM'],
    },
    {
        id: 'hr',
        type: 'web',
        details: true,
        stack: ['PHP', 'Bootstrap', 'CSS'],
    },
    { id: 'academic', type: 'web', stack: [] },
    { id: 'fastfood', type: 'web', stack: [] },
    { id: 'dualui', type: 'web', stack: [] },
]

export const caseTypes = ['monitoring', 'security', 'integrity', 'web']

/** Case number shown on the card: CASE-001, CASE-002… */
export const caseNumber = (id) =>
    `CASE-${String(cases.findIndex((item) => item.id === id) + 1).padStart(3, '0')}`
