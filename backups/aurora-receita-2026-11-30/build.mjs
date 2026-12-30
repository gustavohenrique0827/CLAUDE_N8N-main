import { build } from '/Users/gustavohenriqueportilhogodoi/dev/SPY/node_modules/esbuild/lib/main.js';
const raiz = '/Users/gustavohenriqueportilhogodoi/dev/SPY-receita';
const stubs = {
  DataContext: "export const useData=()=>globalThis.__dados; export const DataProvider=()=>null;",
  AuthContext: "export const useAuth=()=>({user:{name:'Teste',tenantNiche:'Varejo'},activeTenantId:null,isModuleEnabled:()=>true,tenant:null}); export const AuthProvider=()=>null;",
  LocalizationContext: "export const useLocalization=()=>({formatCurrency:(v)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v||0),currency:'BRL',t:(x)=>x,formatDate:(d)=>String(d),language:'pt-BR'});",
  supabase: "export const supabase=null; export const isSupabaseConfigured=false; export const fetchTenantPrimaryColor=async()=>null; export const updateTenantTheme=async()=>{};",
  apiClient: "export const apiFetch=async()=>({ok:false,json:async()=>null}); export const apiUrl=(x)=>x;",
};
await build({ entryPoints: ['entrada.tsx'], bundle: true, platform: 'node', format: 'cjs', outfile: 'saida.cjs', jsx: 'automatic', logLevel: 'error',
  nodePaths: [raiz + '/node_modules', '/Users/gustavohenriqueportilhogodoi/dev/SPY/node_modules'], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
  define: { 'import.meta.env': '{}' },
  plugins: [{ name: 'stubs', setup(b) {
    b.onResolve({ filter: /^@spy\// }, async (a) => b.resolve('./' + a.path.slice(5), { resolveDir: raiz, kind: a.kind }));
    b.onResolve({ filter: /(contexts\/(DataContext|AuthContext|LocalizationContext)|lib\/(supabase|apiClient))(\.js)?$/ }, (a) => ({ path: a.path.replace(/\.js$/, '').split('/').pop(), namespace: 'stub' }));
    b.onLoad({ filter: /(CentralReceita|RupturaReceita|VazamentosReceita|InteligenciaAurora|MapaDaReceita|Oportunidades)\.tsx$/ }, async (a) => { let c = (await import('node:fs')).readFileSync(a.path, 'utf8');
      c = c.replaceAll('useState<RevenueTabId>("mapaReceita")', 'useState<RevenueTabId>((globalThis).__aba || "mapaReceita")').replace('useState<Visao>("tempo")', 'useState<Visao>((globalThis).__visao || "tempo")').replace('useState<Aba | null>(null)', 'useState<Aba | null>((globalThis).__vaz || null)');
      c = c.replace('useState<Aba>("clientes")', 'useState<Aba>((globalThis).__intel || "clientes")').replace('useState<SubAba>("visaoGeral")', 'useState<SubAba>((globalThis).__sub || "visaoGeral")').replace('useState<Filtro>("todas")', 'useState<Filtro>((globalThis).__filtro || "todas")');
      return { contents: c, loader: 'tsx' }; });
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js' }));
  } }] });
