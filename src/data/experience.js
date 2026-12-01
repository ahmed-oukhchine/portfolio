/*
 * Experience and education come from the CV and the portfolio deck only.
 * Exact months and years for SIREN and the Marchica internship are not confirmed,
 * so those entries show their duration instead of dates (see PROJECT_STATUS.md).
 * Copy lives in the translation files under `experience.items.<id>`.
 */
export const experienceEntries = [
    {
        id: 'siren',
        summary: true,
        tags: ['ICMP', 'SNMP'],
        link: { href: '#projects/siren', labelKey: 'experience.viewCase' },
    },
    {
        id: 'marchica',
        summary: true,
        tags: ['PHP'],
    },
]

export const educationEntries = [
    { id: 'dut', summary: true, tags: [] },
    { id: 'bac', summary: false, tags: [] },
]