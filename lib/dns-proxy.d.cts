export function proxy(): Promise<string>;

export function connectHost(host:string,port:number): Promise<import('node:net').Socket>;
