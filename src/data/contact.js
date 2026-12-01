/*
 * Contact details.
 * - The email uses the `oukhchine` spelling. The PDF CV spells it `oukchine`;
 *   confirm which one is correct before publishing.
 * - Phone and LinkedIn are omitted until approved / supplied.
 *   Uncomment or add them here and the Contact section picks them up automatically.
 */
export const contactDetails = {
    email: 'ahmed.oukhchine1@gmail.com',
    github: 'https://github.com/ahmed-oukhchine',
    githubLabel: 'github.com/ahmed-oukhchine',
    // linkedin: 'https://www.linkedin.com/in/...',
}

/*
 * Formspree endpoint, read from the environment (see .env.example).
 * When empty, the form falls back to opening the visitor's email client.
 */
export const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT || ''