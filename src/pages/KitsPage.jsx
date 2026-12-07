import React, { useMemo, useState } from 'react';
import {
  App as AntdApp,
  Button,
  Card,
  Col,
  Collapse,
  Drawer,
  Form,
  Grid,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  CheckCircleFilled,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatMoney } from '../utils/format';

export default function KitsPage({ data, onRefresh }) {
  const { message } = AntdApp.useApp();
  const { isAuthenticated, openLogin } = useAuth();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [kitDrawerOpen, setKitDrawerOpen] = useState(false);
  const [editingKit, setEditingKit] = useState(null);
  const [insumoDrawerOpen, setInsumoDrawerOpen] = useState(false);
  const [editingInsumo, setEditingInsumo] = useState(null);
  const [targetKitId, setTargetKitId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [kitForm] = Form.useForm();
  const [insumoForm] = Form.useForm();
  const modoCantidad = Form.useWatch('modo_cantidad', kitForm);

  const kits = data?.items || [];

  const grouped = useMemo(() => {
    const groups = new Map();
    for (const k of kits) {
      const key = k.grupo_comparativa || `IND_${k.id}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          isComparative: Boolean(k.grupo_comparativa),
          title: k.grupo_comparativa || k.categoria,
          items: [],
        });
      }
      groups.get(key).items.push(k);
    }
    return Array.from(groups.values());
  }, [kits]);

  const openNewKit = () => {
    if (!isAuthenticated) return openLogin();
    setEditingKit(null);
    kitForm.resetFields();
    kitForm.setFieldsValue({
      categoria: 'Decoración',
      modo_cantidad: 'MANUAL',
      cantidad_manual: 20,
      filtro_invitado_categoria: 'TODOS',
      filtro_invitado_estatus: 'ESTIMADOS',
      elegido: 1,
    });
    setKitDrawerOpen(true);
  };

  const openEditKit = (kit) => {
    if (!isAuthenticated) return openLogin();
    setEditingKit(kit);
    kitForm.setFieldsValue(kit);
    setKitDrawerOpen(true);
  };

  const handleSaveKit = async (values) => {
    setSaving(true);
    try {
      if (editingKit) {
        await api.kits.update({ id: editingKit.id, ...values });
        message.success('Proyecto/Kit actualizado');
      } else {
        await api.kits.create(values);
        message.success('Proyecto/Kit creado');
      }
      setKitDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSelectKit = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.kits.selectKit(id);
      message.success('Opción seleccionada para el presupuesto');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleDeleteKit = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.kits.remove(id);
      message.success('Kit eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const openAddInsumo = (kitId) => {
    if (!isAuthenticated) return openLogin();
    setEditingInsumo(null);
    setTargetKitId(kitId);
    insumoForm.resetFields();
    insumoForm.setFieldsValue({
      precio_paquete: 0,
      piezas_por_paquete: 1,
      piezas_requeridas_por_kit: 1,
      costo_envio: 0,
    });
    setInsumoDrawerOpen(true);
  };

  const openEditInsumo = (insumo) => {
    if (!isAuthenticated) return openLogin();
    setEditingInsumo(insumo);
    setTargetKitId(insumo.kit_id);
    insumoForm.setFieldsValue(insumo);
    setInsumoDrawerOpen(true);
  };

  const handleSaveInsumo = async (values) => {
    setSaving(true);
    try {
      if (editingInsumo) {
        await api.kits.updateInsumo({ id: editingInsumo.id, ...values });
        message.success('Insumo actualizado');
      } else {
        await api.kits.addInsumo({ kit_id: targetKitId, ...values });
        message.success('Insumo agregado');
      }
      setInsumoDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInsumo = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.kits.removeInsumo(id);
      message.success('Insumo eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const insumoColumns = [
    { title: 'Insumo', dataIndex: 'nombre_insumo', key: 'nombre_insumo' },
    {
      title: 'Precio Paq.',
      dataIndex: 'precio_paquete',
      key: 'precio_paquete',
      align: 'right',
      render: (v) => formatMoney(v),
    },
    { title: 'Pzas/Paq', dataIndex: 'piezas_por_paquete', key: 'piezas_por_paquete', align: 'right' },
    { title: 'Pzas/Kit', dataIndex: 'piezas_requeridas_por_kit', key: 'piezas_requeridas_por_kit', align: 'right' },
    {
      title: 'Paq. Comprar',
      dataIndex: 'paquetes_necesarios',
      key: 'paquetes_necesarios',
      align: 'right',
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: 'Envío',
      dataIndex: 'costo_envio',
      key: 'costo_envio',
      align: 'right',
      render: (v) => formatMoney(v),
    },
    {
      title: 'Total',
      dataIndex: 'costo_total_insumo',
      key: 'costo_total_insumo',
      align: 'right',
      render: (v) => <Typography.Text strong>{formatMoney(v)}</Typography.Text>,
    },
    {
      title: '',
      key: 'actions',
      width: 80,
      render: (_, r) => (
        <Space size={4}>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditInsumo(r)} />
          <Popconfirm title="¿Eliminar insumo?" onConfirm={() => handleDeleteInsumo(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Row gutter={[12, 12]}>
      <Col span={24}>
        <Row justify="space-between" align="middle">
          <Col>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Proyectos y Kits
            </Typography.Title>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={openNewKit}>
              Nuevo Proyecto/Kit
            </Button>
          </Col>
        </Row>
      </Col>

      {grouped.map((group) => (
        <Col span={24} key={group.key}>
          {group.isComparative && (
            <Typography.Text type="secondary" strong style={{ display: 'block', marginBottom: 6 }}>
              COMPARATIVA: {group.title}
            </Typography.Text>
          )}
          <Row gutter={[12, 12]}>
            {group.items.map((kit) => (
              <Col xs={24} lg={group.items.length > 1 ? 12 : 24} key={kit.id}>
                <Card
                  size="small"
                  className={kit.elegido && group.isComparative ? 'kit-selected-card' : ''}
                  title={
                    <Space wrap>
                      {kit.elegido === 1 && (
                        <Tag color="green" icon={<CheckCircleFilled />}>
                          Elegido
                        </Tag>
                      )}
                      <span>{kit.nombre}</span>
                    </Space>
                  }
                  extra={
                    <Space size={4}>
                      {group.isComparative && kit.elegido !== 1 && (
                        <Button size="small" type="primary" onClick={() => handleSelectKit(kit.id)}>
                          Elegir
                        </Button>
                      )}
                      <Button size="small" icon={<EditOutlined />} onClick={() => openEditKit(kit)} />
                      <Popconfirm title="¿Eliminar kit?" onConfirm={() => handleDeleteKit(kit.id)}>
                        <Button size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  }
                >
                  <Row justify="space-between" align="middle" style={{ marginBottom: 8 }}>
                    <Col>
                      <Space wrap size={4}>
                        <Tag>{kit.categoria}</Tag>
                        {kit.modo_cantidad === 'DINAMICO_INVITADOS' ? (
                          <Tag color="purple" icon={<TeamOutlined />}>
                            Dinámico: {kit.filtro_invitado_categoria} ({kit.filtro_invitado_estatus}) ={' '}
                            {kit.cantidad_objetivo}
                          </Tag>
                        ) : (
                          <Tag color="cyan">Cantidad: {kit.cantidad_objetivo}</Tag>
                        )}
                      </Space>
                    </Col>
                    <Col style={{ textAlign: 'right' }}>
                      <div>
                        <Typography.Text strong style={{ fontSize: 16, color: '#0B3041' }}>
                          {formatMoney(kit.costo_total_kit)}
                        </Typography.Text>
                      </div>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        PU: {formatMoney(kit.costo_unitario_real)}
                      </Typography.Text>
                    </Col>
                  </Row>

                  <Collapse
                    size="small"
                    items={[
                      {
                        key: 'insumos',
                        label: `Insumos (${kit.insumos?.length || 0})`,
                        extra: (
                          <Button
                            size="small"
                            type="link"
                            icon={<PlusOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              openAddInsumo(kit.id);
                            }}
                          >
                            Insumo
                          </Button>
                        ),
                        children: (
                          <Table
                            rowKey="id"
                            columns={insumoColumns}
                            dataSource={kit.insumos || []}
                            size="small"
                            pagination={false}
                            scroll={{ x: 640 }}
                          />
                        ),
                      },
                    ]}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      ))}

      <Drawer
        title={editingKit ? 'Editar Proyecto/Kit' : 'Nuevo Proyecto/Kit'}
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 420}
        open={kitDrawerOpen}
        onClose={() => setKitDrawerOpen(false)}
      >
        <Form form={kitForm} layout="vertical" onFinish={handleSaveKit}>
          <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: 'Requerido' }]}>
            <Input placeholder="Ej. Centros de mesa - Opción 5" />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="categoria" label="Categoría" rules={[{ required: true }]}>
                <Input placeholder="Decoración, Recuerdos..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="grupo_comparativa" label="Grupo Comparativa (opcional)">
                <Input placeholder="Ej. CENTROS_DE_MESA" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="modo_cantidad" label="Modo de Cantidad">
            <Select
              options={[
                { value: 'MANUAL', label: 'Manual (cantidad fija)' },
                { value: 'DINAMICO_INVITADOS', label: 'Dinámico (según invitados)' },
              ]}
            />
          </Form.Item>
          {modoCantidad === 'DINAMICO_INVITADOS' ? (
            <Row gutter={8}>
              <Col span={12}>
                <Form.Item name="filtro_invitado_categoria" label="Categoría Invitado">
                  <Select
                    options={[
                      { value: 'TODOS', label: 'Todos' },
                      { value: 'Hombre', label: 'Hombres' },
                      { value: 'Mujer', label: 'Mujeres' },
                      { value: 'Niño', label: 'Niños' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="filtro_invitado_estatus" label="Conteo RSVP">
                  <Select
                    options={[
                      { value: 'ESTIMADOS', label: 'Estimados (no cancelados)' },
                      { value: 'CONFIRMADOS', label: 'Solo Confirmados' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>
          ) : (
            <Form.Item name="cantidad_manual" label="Cantidad objetivo">
              <InputNumber style={{ width: '100%' }} min={1} />
            </Form.Item>
          )}
          <Form.Item name="notas" label="Notas">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            Guardar Proyecto
          </Button>
        </Form>
      </Drawer>

      <Drawer
        title={editingInsumo ? 'Editar Insumo' : 'Agregar Insumo'}
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 400}
        open={insumoDrawerOpen}
        onClose={() => setInsumoDrawerOpen(false)}
      >
        <Form form={insumoForm} layout="vertical" onFinish={handleSaveInsumo}>
          <Form.Item name="nombre_insumo" label="Nombre del Insumo" rules={[{ required: true }]}>
            <Input placeholder="Ej. Tira de luz LED" />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="precio_paquete" label="Precio por paquete">
                <InputNumber style={{ width: '100%' }} min={0} prefix="$" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="piezas_por_paquete" label="Piezas por paquete" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="piezas_requeridas_por_kit" label="Piezas por kit">
                <InputNumber style={{ width: '100%' }} min={0.01} step={0.1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="costo_envio" label="Costo de envío">
                <InputNumber style={{ width: '100%' }} min={0} prefix="$" />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            Guardar Insumo
          </Button>
        </Form>
      </Drawer>
    </Row>
  );
}
