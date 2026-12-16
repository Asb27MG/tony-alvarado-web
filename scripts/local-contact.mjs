import { loadEnv } from 'vite'
import { contact } from '../api/contacto.js'
export function localContact() {
  function install(server) {
    const env = {...loadEnv(server.config.mode,server.config.root,''),...process.env}
    server.middlewares.use('/api/contacto',(req,res)=> {
      contact(req,res,env).catch(()=>{ res.statusCode=500;res.end() })
    })
  }
  return { name:'contacto-local', configureServer:install, configurePreviewServer:install }
}
