import { QueryClientProvider } from '@tanstack/react-query'
import { Helmet, HelmetProvider } from 'react-helmet-async'
import './Index.css'

import { queryClient } from './lib/ReactQuery'
import { AppRoutes } from './pages/Rotes'
import { AuthContextProvider } from './context/AuthContext'
import { Toaster } from 'sonner'

export function App() {

  return (
   <HelmetProvider>
    <Helmet titleTemplate='%s | SisTarefas' />
    <QueryClientProvider client={queryClient}>
      <AuthContextProvider>
        <Toaster duration={1000} closeButton richColors position='top-center'/>
        <AppRoutes/>
      </AuthContextProvider>
    </QueryClientProvider>
   </HelmetProvider>
  )
}

