export const W={economy:{stability:.4,influence:.2},living:{economy:1.2},support:{living:1.2},stability:{support:.6,military:.1},military:{economy:.5},influence:{economy:.4,military:.3,stability:.2}};
export const K=Object.keys(W);
// one month: each stat goes a quarter of the way to where its feeders say it should be
export function month(s,rest,push={},rate=.25){const n={};for(const k of K){let t=rest[k]+(push[k]||0);for(const j in W[k])t+=W[k][j]*(s[j]-rest[j]);n[k]=Math.max(0,Math.min(100,s[k]+rate*(t-s[k])))}return n}
