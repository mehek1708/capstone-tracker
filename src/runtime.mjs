export function isDemoEnabled(environment,explicitPreviewFlag){
  return environment!=='production'||explicitPreviewFlag==='true';
}
export const demoNavigationEnabled=isDemoEnabled(process.env.NODE_ENV,process.env.NEXT_PUBLIC_ENABLE_DEMO);
