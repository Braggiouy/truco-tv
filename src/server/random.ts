/** Like Math.random, but nobody can predict the next card. */
export const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
