import asset from '@/assets/casa-sertao.png.asset.json';
export function Brand({className=''}:{className?:string}) { return <img className={`brand ${className}`} src={import.meta.env['VITE_STATIC_BUILD'] ? './casa-sertao.png' : asset.url} width={200} height={200} alt="Casa do Sertão" fetchPriority="high"/>; }
