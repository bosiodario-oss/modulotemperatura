import { Routes, Route, Navigate } from 'react-router-dom'
import Layout, { ExternalLayout } from './components/Layout'
import Hub from './pages/Hub'

import Dashboard from './pages/simon/Dashboard'
import CentroControl from './pages/simon/CentroControl'
import Viajes from './pages/simon/Viajes'
import DetalleViaje from './pages/simon/DetalleViaje'
import Incidentes from './pages/simon/Incidentes'
import IncidenteDetalle from './pages/simon/IncidenteDetalle'
import Informes from './pages/simon/Informes'
import InformeViaje from './pages/simon/InformeViaje'
import Sensores from './pages/simon/Sensores'
import Avisos from './pages/simon/Avisos'
import MercaderiasCliente from './pages/simon/MercaderiasCliente'
import Puestos from './pages/simon/Puestos'
import Catalogo from './pages/simon/Catalogo'
import Perfiles from './pages/simon/Perfiles'

import VistaGeneral from './pages/mips/VistaGeneral'
import DeclararViaje from './pages/mips/DeclararViaje'
import PosiblesSiniestros from './pages/mips/PosiblesSiniestros'
import Casos from './pages/mips/Casos'
import CasoDetalle from './pages/mips/CasoDetalle'
import Recuperos from './pages/mips/Recuperos'

import MisCargas from './pages/extranet/MisCargas'
import ExtranetInformes from './pages/extranet/ExtranetInformes'
import MisSiniestros from './pages/extranet/MisSiniestros'

import KpisTemperatura from './pages/assistdata/KpisTemperatura'
import DatosMips from './pages/assistdata/DatosMips'

import Inspector from './pages/externo/Inspector'
import Liquidador from './pages/externo/Liquidador'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Hub />} />

      <Route path="/simon" element={<Layout product="simon" />}>
        <Route index element={<Navigate to="centro-control" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="centro-control" element={<CentroControl />} />
        <Route path="viajes" element={<Viajes />} />
        <Route path="viajes/nuevo" element={<DeclararViaje door="simon" />} />
        <Route path="viajes/:id" element={<DetalleViaje />} />
        <Route path="incidentes" element={<Incidentes />} />
        <Route path="incidentes/:id" element={<IncidenteDetalle />} />
        <Route path="informes" element={<Informes />} />
        <Route path="informes/:id" element={<InformeViaje />} />
        <Route path="sensores" element={<Sensores />} />
        <Route path="avisos" element={<Avisos />} />
        <Route path="clientes/mercaderias" element={<MercaderiasCliente />} />
        <Route path="usuarios/puestos" element={<Puestos />} />
        <Route path="config/catalogo" element={<Catalogo />} />
        <Route path="config/perfiles" element={<Perfiles />} />
      </Route>

      <Route path="/mips" element={<Layout product="mips" />}>
        <Route index element={<Navigate to="vista-general" replace />} />
        <Route path="vista-general" element={<VistaGeneral />} />
        <Route path="declarar" element={<DeclararViaje door="mips" />} />
        <Route path="siniestros/posibles" element={<PosiblesSiniestros />} />
        <Route path="siniestros/casos" element={<Casos />} />
        <Route path="siniestros/casos/:id" element={<CasoDetalle />} />
        <Route path="siniestros/recuperos" element={<Recuperos />} />
      </Route>

      <Route path="/extranet" element={<Layout product="extranet" />}>
        <Route index element={<Navigate to="cargas" replace />} />
        <Route path="cargas" element={<MisCargas />} />
        <Route path="cargas/:id" element={<MisCargas />} />
        <Route path="declarar" element={<DeclararViaje door="extranet" />} />
        <Route path="informes" element={<ExtranetInformes />} />
        <Route path="informes/:id" element={<InformeViaje external />} />
        <Route path="siniestros" element={<MisSiniestros />} />
      </Route>

      <Route path="/assistdata" element={<Layout product="assistdata" />}>
        <Route index element={<Navigate to="kpis" replace />} />
        <Route path="kpis" element={<KpisTemperatura />} />
        <Route path="datos" element={<DatosMips />} />
      </Route>

      <Route path="/externo" element={<ExternalLayout />}>
        <Route path="inspector/:id" element={<Inspector />} />
        <Route path="liquidador/:id" element={<Liquidador />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
