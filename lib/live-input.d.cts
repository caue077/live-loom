export type LiveInput = {url:string;headers:Record<string,string>};
export function validateInputs(result:unknown):LiveInput[];
export function inputArgs(inputs:LiveInput[]):string[];
export function mapArgs(inputs:LiveInput[]):string[];
