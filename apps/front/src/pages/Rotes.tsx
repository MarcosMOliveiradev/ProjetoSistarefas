import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { SignIn } from "./auth/SignIn";

import { AppLayout } from "./layout/AppLayout";
import { Atividades } from "./app/Atividades";
import { Video } from "./app/Videos";
import { Profile } from "./app/Profille";
import { useAuth } from "@/hooks/UseAuth";
import { FeedbackRelatorio } from "./app/FeedbackRelatorio";
import { Dashboard } from "./app/Dashboard";
import { GerenciarGrupos } from "./app/GerenciarGrupos";
import { GerenciaPresenca } from "./app/GerenciaPresenca";
import { ConsultarPresenca } from "./app/ConsultarPresenca";
import { Sobre } from "./app/Sobre";
import { AnaliseMensal } from "./app/AnaliseMensal";
import { AnalisesMensais } from "./app/AnalisesMensais";
import { Kanban } from "./app/Kanban";

export function AppRoutes() {
    const { token, isLoadingUserStorageData } = useAuth()

    if(isLoadingUserStorageData) {
        return <div className="flex flex-col justify-between text-center items-center">Carregando...</div>
    }

   return (
    <BrowserRouter>
        <Routes>
            {
                !token ? (
                    <>
                        <Route path="/auth" element={<SignIn/>} />
                        <Route path="*" element={<Navigate to="/auth" replace />} />
                    </>
                ) : (
                    <>
                        {/* Rotas privadas */}
                        <Route path="/" element={<AppLayout/>} >
                            <Route path="/" index element={<Atividades/>} />
                            <Route path="/video" element={<Video/>} />
                            <Route path="/Profile" element={<Profile/>} />
                            <Route path="/Feedback" element={<FeedbackRelatorio/>} />
                            <Route path="/gerenciargrupo" element={<GerenciarGrupos/>}/>
                            <Route path="/gerenciarpresenca" element={<GerenciaPresenca/>}/>
                            <Route path="/sobre" element={<Sobre />}/>
                            <Route path="/dash" element={<Dashboard/>} />
                            <Route path="/consultar" element={<ConsultarPresenca/>} />
                            <Route path="/analise" element={<AnaliseMensal/>} />
                            <Route path="/analises" element={<AnalisesMensais/>} />
                            <Route path="/kanban" element={<Kanban/>} />
                            <Route path="/video" element={<Video/>} />
                        </Route>
                         <Route path="*" element={<Navigate to="/" replace />} />
                    </>
                )
            }
        </Routes>
    </BrowserRouter>
  )
}