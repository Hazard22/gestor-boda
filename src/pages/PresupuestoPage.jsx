import React, { useMemo, useState } from 'react';
import {
  App as AntdApp,
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Grid,
  Input,
  InputNumber,
  List,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import {
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  LinkOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatMoney } from '../utils/format';

const STATUS_COLORS = {
  Pendiente: 'default',
  Abonado: 'processing',
  Liquidado: 'success',
};

export default function PresupuestoPage({ data, onRefresh }) {
  const { message } = AntdApp.useApp();
  const { isAuthenticated, openLogin } = useAuth();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [catFilter, setCatFilter] = useState('TODAS');
  const [conceptDrawerOpen, setConceptDrawerOpen] = useState(false);
  const [abonoDrawerOpen, setAbonoDrawerOpen] = useState(false);
  const [editingConcept, setEditingConcept] = useState(null);
  const [saving, setSaving] = useState(false);

  const [conceptForm] = Form.useForm();
  const [abonoForm] = Form.useForm();

  const conceptos = data?.conceptos || [];
  const abonos = data?.abonos || [];
  const gruposKit = data?.gruposKit || [];
  const resumen = data?.resumen || {};

  const categorias = useMemo(() => {
    const set = new Set(conceptos.map((c) => c.categoria).filter(Boolean));
    return ['TODAS', ...Array.from(set)];
  }, [conceptos]);

  const filteredConceptos = useMemo(() => {
    if (catFilter === 'TODAS') return conceptos;
    return conceptos.filter((c) => c.categoria === catFilter);
  }, [conceptos, catFilter]);

  const openNewConcept = () => {
    if (!isAuthenticated) return openLogin();
    setEditingConcept(null);
    conceptForm.resetFields();
    conceptForm.setFieldsValue({
      categoria: 'General',
      costo_total_estimado: 0,
      es_cubierto_por_padrinos: false,
      responsable_pago: 'Novios',
    });
    setConceptDrawerOpen(true);
  };

  const openEditConcept = (record) => {
    if (!isAuthenticated) return openLogin();
    setEditingConcept(record);
    conceptForm.setFieldsValue({
      ...record,
      es_cubierto_por_padrinos: Boolean(record.es_cubierto_por_padrinos),
    });
    setConceptDrawerOpen(true);
  };

  const openNewAbono = (conceptoPreselected) => {
    if (!isAuthenticated) return openLogin();
    abonoForm.resetFields();
    abonoForm.setFieldsValue({
      concepto_id: conceptoPreselected?.id,
      fecha_pago: new Date().toISOString().slice(0, 10),
      pagado_por: conceptoPreselected?.es_cubierto_por_padrinos ? 'Padrinos' : 'Novios',
      metodo_pago: 'Transferencia',
    });
    setAbonoDrawerOpen(true);
  };

  const handleSaveConcept = async (values) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        es_cubierto_por_padrinos: values.es_cubierto_por_padrinos ? 1 : 0,
      };
      if (editingConcept) {
        await api.presupuesto.update({ id: editingConcept.id, ...payload });
        message.success('Concepto actualizado');
      } else {
        await api.presupuesto.create(payload);
        message.success('Concepto agregado');
      }
      setConceptDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConcept = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.presupuesto.remove(id);
      message.success('Concepto eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleSaveAbono = async (values) => {
    setSaving(true);
    try {
      await api.abonos.create(values);
      message.success('Abono registrado');
      setAbonoDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAbono = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.abonos.remove(id);
      message.success('Abono eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const columns = [
    {
      title: 'Concepto',
      dataIndex: 'concepto',
      key: 'concepto',
      render: (text, r) => (
        <div>
          <Typography.Text strong>{text}</Typography.Text>
          {r.grupo_kit_vinculado && (
            <div>
              <Tag color="geekblue" icon={<LinkOutlined />} style={{ marginTop: 2 }}>
                Kit: {r.grupo_kit_vinculado}
              </Tag>
            </div>
          )}
        </div>
      ),
    },
    { title: 'Categoría', dataIndex: 'categoria', key: 'categoria' },
    {
      title: 'Responsable',
      dataIndex: 'responsable_pago',
      key: 'responsable_pago',
      render: (v, r) => (
        <Tag color={r.es_cubierto_por_padrinos ? 'green' : 'blue'}>{v}</Tag>
      ),
    },
    {
      title: 'Costo',
      dataIndex: 'costo_final',
      key: 'costo_final',
      align: 'right',
      render: (v) => formatMoney(v),
    },
    {
      title: 'Abonado',
      dataIndex: 'total_abonado',
      key: 'total_abonado',
      align: 'right',
      render: (v) => formatMoney(v),
    },
    {
      title: 'Pendiente',
      dataIndex: 'saldo_pendiente',
      key: 'saldo_pendiente',
      align: 'right',
      render: (v) => (
        <Typography.Text type={Number(v) > 0 ? 'danger' : 'success'}>
          {formatMoney(v)}
        </Typography.Text>
      ),
    },
    {
      title: 'Estatus',
      dataIndex: 'estatus_pago',
      key: 'estatus_pago',
      render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 140,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<DollarOutlined />} onClick={() => openNewAbono(record)} title="Abonar" />
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditConcept(record)} />
          <Popconfirm title="¿Eliminar concepto?" onConfirm={() => handleDeleteConcept(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Row gutter={[12, 12]}>
      <Col span={24}>
        <Row gutter={[8, 8]} justify="space-between" align="middle">
          <Col>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Presupuesto y Abonos
            </Typography.Title>
          </Col>
          <Col>
            <Space wrap>
              <Button icon={<DollarOutlined />} onClick={() => openNewAbono(null)}>
                Registrar Abono
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={openNewConcept}>
                Nuevo Concepto
              </Button>
            </Space>
          </Col>
        </Row>
      </Col>

      <Col xs={12} md={6}>
        <Card size="small">
          <Statistic title="Total Evento" value={Number(resumen.costoTotalEvento || 0)} formatter={(v) => formatMoney(v)} valueStyle={{ fontSize: 16 }} />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Statistic title="Padrinos" value={Number(resumen.cubiertoPorPadrinos || 0)} formatter={(v) => formatMoney(v)} valueStyle={{ fontSize: 16, color: '#2E7D32' }} />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Statistic title="Abonado" value={Number(resumen.totalAbonado || 0)} formatter={(v) => formatMoney(v)} valueStyle={{ fontSize: 16, color: '#1677ff' }} />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Statistic title="Saldo Novios" value={Number(resumen.saldoPendienteNovios || 0)} formatter={(v) => formatMoney(v)} valueStyle={{ fontSize: 16, color: '#cf1322' }} />
        </Card>
      </Col>

      <Col span={24}>
        <Tabs
          items={[
            {
              key: 'conceptos',
              label: `Conceptos (${filteredConceptos.length})`,
              children: (
                <>
                  <div style={{ marginBottom: 12 }}>
                    <Select
                      style={{ width: isMobile ? '100%' : 240 }}
                      value={catFilter}
                      onChange={setCatFilter}
                      options={categorias.map((c) => ({
                        value: c,
                        label: c === 'TODAS' ? 'Categoría: Todas' : c,
                      }))}
                    />
                  </div>
                  {isMobile ? (
                    <List
                      dataSource={filteredConceptos}
                      renderItem={(item) => (
                        <Card size="small" style={{ marginBottom: 8 }}>
                          <Row justify="space-between" align="top">
                            <Col flex="1">
                              <Typography.Text strong>{item.concepto}</Typography.Text>
                              <div style={{ marginTop: 4 }}>
                                <Tag>{item.categoria}</Tag>
                                <Tag color={item.es_cubierto_por_padrinos ? 'green' : 'blue'}>
                                  {item.responsable_pago}
                                </Tag>
                                <Tag color={STATUS_COLORS[item.estatus_pago]}>{item.estatus_pago}</Tag>
                              </div>
                              <div style={{ marginTop: 6, fontSize: 12 }}>
                                Costo: <b>{formatMoney(item.costo_final)}</b> · Abonado:{' '}
                                <b>{formatMoney(item.total_abonado)}</b> · Saldo:{' '}
                                <b style={{ color: Number(item.saldo_pendiente) > 0 ? '#cf1322' : '#2E7D32' }}>
                                  {formatMoney(item.saldo_pendiente)}
                                </b>
                              </div>
                            </Col>
                            <Col>
                              <Space direction="vertical" size={4}>
                                <Button size="small" icon={<DollarOutlined />} onClick={() => openNewAbono(item)} />
                                <Button size="small" icon={<EditOutlined />} onClick={() => openEditConcept(item)} />
                              </Space>
                            </Col>
                          </Row>
                        </Card>
                      )}
                    />
                  ) : (
                    <Table
                      rowKey="id"
                      columns={columns}
                      dataSource={filteredConceptos}
                      size="small"
                      pagination={{ pageSize: 20 }}
                    />
                  )}
                </>
              ),
            },
            {
              key: 'abonos',
              label: `Historial de Abonos (${abonos.length})`,
              children: (
                <List
                  dataSource={abonos}
                  renderItem={(a) => (
                    <Card size="small" style={{ marginBottom: 8 }}>
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Typography.Text strong>{a.concepto}</Typography.Text>
                          <div>
                            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                              {formatDate(a.fecha_pago)} · {a.pagado_por} · {a.metodo_pago || 'N/A'}
                              {a.descripcion ? ` · ${a.descripcion}` : ''}
                            </Typography.Text>
                          </div>
                        </Col>
                        <Col>
                          <Space>
                            <Typography.Text strong style={{ color: '#2E7D32' }}>
                              {formatMoney(a.monto)}
                            </Typography.Text>
                            <Popconfirm title="¿Eliminar abono?" onConfirm={() => handleDeleteAbono(a.id)}>
                              <Button size="small" danger icon={<DeleteOutlined />} />
                            </Popconfirm>
                          </Space>
                        </Col>
                      </Row>
                    </Card>
                  )}
                />
              ),
            },
          ]}
        />
      </Col>

      <Drawer
        title={editingConcept ? 'Editar Concepto' : 'Nuevo Concepto'}
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 420}
        open={conceptDrawerOpen}
        onClose={() => setConceptDrawerOpen(false)}
      >
        <Form form={conceptForm} layout="vertical" onFinish={handleSaveConcept}>
          <Form.Item name="concepto" label="Concepto" rules={[{ required: true, message: 'Requerido' }]}>
            <Input placeholder="Ej. Banquete y mobiliario" />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="categoria" label="Categoría">
                <Input placeholder="Ceremonia, Recepción..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="costo_total_estimado" label="Costo Estimado">
                <InputNumber style={{ width: '100%' }} min={0} prefix="$" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="es_cubierto_por_padrinos" label="¿Cubre Padrino?" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="responsable_pago" label="Responsable">
                <Input placeholder="Novios, Jaime..." />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="grupo_kit_vinculado" label="Vincular a grupo de Kits (opcional)">
            <Select
              allowClear
              placeholder="Sin vincular (usa costo manual)"
              options={gruposKit.map((g) => ({ value: g, label: g }))}
            />
          </Form.Item>
          <Form.Item name="notas" label="Notas">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            Guardar Concepto
          </Button>
        </Form>
      </Drawer>

      <Drawer
        title="Registrar Abono / Pago"
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 400}
        open={abonoDrawerOpen}
        onClose={() => setAbonoDrawerOpen(false)}
      >
        <Form form={abonoForm} layout="vertical" onFinish={handleSaveAbono}>
          <Form.Item name="concepto_id" label="Concepto" rules={[{ required: true, message: 'Selecciona un concepto' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={conceptos.map((c) => ({
                value: c.id,
                label: `${c.concepto} (Pend: ${formatMoney(c.saldo_pendiente)})`,
              }))}
            />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="monto" label="Monto" rules={[{ required: true, message: 'Requerido' }]}>
                <InputNumber style={{ width: '100%' }} min={1} prefix="$" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="fecha_pago" label="Fecha de pago" rules={[{ required: true }]}>
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="pagado_por" label="Pagado por">
                <Select
                  options={[
                    { value: 'Novios', label: 'Novios' },
                    { value: 'Padrinos', label: 'Padrinos' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="metodo_pago" label="Método de pago">
                <Select
                  options={[
                    { value: 'Transferencia', label: 'Transferencia' },
                    { value: 'Efectivo', label: 'Efectivo' },
                    { value: 'Tarjeta', label: 'Tarjeta' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="descripcion" label="Descripción">
            <Input placeholder="Ej. 2do anticipo vestido" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            Guardar Abono
          </Button>
        </Form>
      </Drawer>
    </Row>
  );
}
