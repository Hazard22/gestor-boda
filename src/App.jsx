import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Grid, Space, Spin, Tabs, Tag, Typography } from 'antd';
import {
  CrownOutlined,
  DashboardOutlined,
  DollarOutlined,
  GiftOutlined,
  LockOutlined,
  ReloadOutlined,
  TeamOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import { api } from './services/api';
import { useAuth } from './context/AuthContext';
import DashboardPage from './pages/DashboardPage';
import InvitadosPage from './pages/InvitadosPage';
import PresupuestoPage from './pages/PresupuestoPage';
import KitsPage from './pages/KitsPage';
import CortejoPage from './pages/CortejoPage';

const NAV_ITEMS = [
  { key: 'resumen', label: 'Resumen', icon: <DashboardOutlined /> },
  { key: 'invitados', label: 'Invitados', icon: <TeamOutlined /> },
  { key: 'presupuesto', label: 'Presupuesto', icon: <DollarOutlined /> },
  { key: 'kits', label: 'Kits', icon: <GiftOutlined /> },
  { key: 'cortejo', label: 'Cortejo', icon: <CrownOutlined /> },
];

export default function App() {
  const { isAuthenticated, openLogin, logout } = useAuth();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [activeTab, setActiveTab] = useState('resumen');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [invitadosData, setInvitadosData] = useState(null);
  const [presupuestoData, setPresupuestoData] = useState(null);
  const [kitsData, setKitsData] = useState(null);
  const [cortejoData, setCortejoData] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [inv, pres, kits, cort] = await Promise.all([
        api.invitados.list(),
        api.presupuesto.get(),
        api.kits.list(),
        api.cortejo.list(),
      ]);
      setInvitadosData(inv);
      setPresupuestoData(pres);
      setKitsData(kits);
      setCortejoData(cort);
    } catch (err) {
      setError(err.message || 'No se pudo conectar con la base de datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <Typography.Text strong style={{ color: '#fff', fontSize: 16 }}>
            Diana &amp; Johan
          </Typography.Text>
          {!isMobile && (
            <Typography.Text style={{ color: 'rgba(255,255,255,0.72)', marginLeft: 10, fontSize: 12 }}>
              Planeación de Boda
            </Typography.Text>
          )}
        </div>

        <Space size={8}>
          <Button
            size="small"
            icon={<ReloadOutlined />}
            onClick={loadAll}
            loading={loading}
            ghost
            style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
          />
          {isAuthenticated ? (
            <Space size={6}>
              <Tag color="green" style={{ margin: 0 }}>
                Edición
              </Tag>
              <Button size="small" icon={<UnlockOutlined />} onClick={logout}>
                Bloquear
              </Button>
            </Space>
          ) : (
            <Button size="small" type="primary" style={{ background: '#C89B3C', borderColor: '#C89B3C' }} icon={<LockOutlined />} onClick={openLogin}>
              Editar
            </Button>
          )}
        </Space>
      </header>

      {!isMobile && (
        <div className="desktop-nav">
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              style={{ marginBottom: 0 }}
              items={NAV_ITEMS.map((item) => ({
                key: item.key,
                label: (
                  <span>
                    {item.icon} {item.label}
                  </span>
                ),
              }))}
            />
          </div>
        </div>
      )}

      <main className="app-content">
        {error && (
          <Alert
            type="error"
            showIcon
            message="Error al cargar datos"
            description={error}
            action={
              <Button size="small" onClick={loadAll}>
                Reintentar
              </Button>
            }
            style={{ marginBottom: 16 }}
          />
        )}

        {loading && !invitadosData ? (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <Spin size="large" tip="Cargando planeación..." />
          </div>
        ) : (
          <>
            {activeTab === 'resumen' && (
              <DashboardPage
                invitadosData={invitadosData}
                presupuestoData={presupuestoData}
                kitsData={kitsData}
                cortejoData={cortejoData}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'invitados' && (
              <InvitadosPage data={invitadosData} onRefresh={loadAll} />
            )}
            {activeTab === 'presupuesto' && (
              <PresupuestoPage data={presupuestoData} onRefresh={loadAll} />
            )}
            {activeTab === 'kits' && (
              <KitsPage data={kitsData} onRefresh={loadAll} />
            )}
            {activeTab === 'cortejo' && (
              <CortejoPage data={cortejoData} onRefresh={loadAll} />
            )}
          </>
        )}
      </main>

      {isMobile && (
        <nav className="mobile-bottom-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`mobile-nav-btn ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
