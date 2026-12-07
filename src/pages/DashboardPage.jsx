import React from 'react';
import { Card, Col, Progress, Row, Statistic, Tag, Typography, List } from 'antd';
import {
  DollarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  GiftOutlined,
} from '@ant-design/icons';
import { formatMoney } from '../utils/format';

export default function DashboardPage({ invitadosData, presupuestoData, kitsData, cortejoData, onNavigate }) {
  const invResumen = invitadosData?.resumen || {};
  const finResumen = presupuestoData?.resumen || {};
  const cortejo = cortejoData?.items || [];
  const kits = kitsData?.items || [];

  const pendientesCortejo = cortejo.filter((c) => c.estatus === 'Pendiente');
  const kitsElegidos = kits.filter((k) => k.elegido === 1);

  const noviosTotal = Number(finResumen.cubiertoPorNovios || 0);
  const noviosAbonado = Number(finResumen.totalAbonado || 0);
  const progresoNovios = noviosTotal > 0 ? Math.min(100, Math.round((noviosAbonado / noviosTotal) * 100)) : 0;

  return (
    <Row gutter={[12, 12]}>
      <Col span={24}>
        <Typography.Title level={4} style={{ margin: '4px 0 8px' }}>
          Resumen General de la Boda
        </Typography.Title>
      </Col>

      <Col xs={12} md={6}>
        <Card className="stat-card" hoverable onClick={() => onNavigate('presupuesto')}>
          <Statistic
            title="Costo Total Evento"
            value={Number(finResumen.costoTotalEvento || 0)}
            precision={2}
            prefix={<DollarOutlined />}
            formatter={(val) => formatMoney(val)}
            valueStyle={{ fontSize: 18, color: '#0B3041' }}
          />
        </Card>
      </Col>

      <Col xs={12} md={6}>
        <Card className="stat-card" hoverable onClick={() => onNavigate('presupuesto')}>
          <Statistic
            title="Cubren Padrinos"
            value={Number(finResumen.cubiertoPorPadrinos || 0)}
            precision={2}
            formatter={(val) => formatMoney(val)}
            valueStyle={{ fontSize: 18, color: '#2E7D32' }}
          />
        </Card>
      </Col>

      <Col xs={12} md={6}>
        <Card className="stat-card" hoverable onClick={() => onNavigate('presupuesto')}>
          <Statistic
            title="Abonado a la Fecha"
            value={Number(finResumen.totalAbonado || 0)}
            precision={2}
            formatter={(val) => formatMoney(val)}
            valueStyle={{ fontSize: 18, color: '#1677ff' }}
          />
        </Card>
      </Col>

      <Col xs={12} md={6}>
        <Card className="stat-card" hoverable onClick={() => onNavigate('presupuesto')}>
          <Statistic
            title="Saldo Pendiente Novios"
            value={Number(finResumen.saldoPendienteNovios || 0)}
            precision={2}
            formatter={(val) => formatMoney(val)}
            valueStyle={{ fontSize: 18, color: '#cf1322' }}
          />
        </Card>
      </Col>

      <Col xs={24} md={12}>
        <Card title="Avance de Pagos (Novios)" size="small">
          <Progress percent={progresoNovios} status="active" strokeColor="#0B3041" />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {formatMoney(noviosAbonado)} abonados de {formatMoney(noviosTotal)} a cubrir por los novios.
          </Typography.Text>
        </Card>
      </Col>

      <Col xs={24} md={12}>
        <Card
          title={
            <span>
              <TeamOutlined /> Invitados ({Number(invResumen.estimados || 0)} estimados)
            </span>
          }
          size="small"
          hoverable
          onClick={() => onNavigate('invitados')}
        >
          <Row gutter={[8, 8]}>
            <Col span={12}>
              <Tag color="magenta">Diana: {Number(invResumen.diana || 0)}</Tag>
              <Tag color="blue">Johan: {Number(invResumen.johan || 0)}</Tag>
            </Col>
            <Col span={12} style={{ textAlign: 'right' }}>
              <Tag color="green">
                <CheckCircleOutlined /> Confirmados: {Number(invResumen.confirmados || 0)}
              </Tag>
            </Col>
            <Col span={24}>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Hombres: {Number(invResumen.hombres || 0)} · Mujeres: {Number(invResumen.mujeres || 0)} ·
                Niños: {Number(invResumen.ninos || 0)} · Sin id.: {Number(invResumen.sin_identificar || 0)}
              </Typography.Text>
            </Col>
          </Row>
        </Card>
      </Col>

      <Col xs={24} md={12}>
        <Card
          title={
            <span>
              <GiftOutlined /> Kits Activos ({kitsElegidos.length})
            </span>
          }
          size="small"
          hoverable
          onClick={() => onNavigate('kits')}
        >
          <List
            size="small"
            dataSource={kitsElegidos}
            renderItem={(k) => (
              <List.Item style={{ padding: '6px 0' }}>
                <div>
                  <Typography.Text strong>{k.nombre}</Typography.Text>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {k.cantidad_objetivo} uds · {formatMoney(k.costo_unitario_real)}/u
                    </Typography.Text>
                  </div>
                </div>
                <Typography.Text strong>{formatMoney(k.costo_total_kit)}</Typography.Text>
              </List.Item>
            )}
          />
        </Card>
      </Col>

      <Col xs={24} md={12}>
        <Card
          title={`Pendientes de Cortejo (${pendientesCortejo.length})`}
          size="small"
          hoverable
          onClick={() => onNavigate('cortejo')}
        >
          {pendientesCortejo.length === 0 ? (
            <Typography.Text type="success">¡Todos los roles del cortejo están asignados!</Typography.Text>
          ) : (
            <List
              size="small"
              dataSource={pendientesCortejo}
              renderItem={(c) => (
                <List.Item style={{ padding: '6px 0' }}>
                  <span>{c.rol_o_titulo}</span>
                  <Tag color="orange">Pendiente ({c.cantidad_personas} pers.)</Tag>
                </List.Item>
              )}
            />
          )}
        </Card>
      </Col>
    </Row>
  );
}
