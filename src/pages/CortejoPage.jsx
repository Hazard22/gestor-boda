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
  Tabs,
  Tag,
  Typography,
} from 'antd';
import { DeleteOutlined, EditOutlined, GiftOutlined, PlusOutlined } from '@ant-design/icons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatMoney } from '../utils/format';

export default function CortejoPage({ data, onRefresh }) {
  const { message } = AntdApp.useApp();
  const { isAuthenticated, openLogin } = useAuth();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const items = data?.items || [];
  const kits = data?.kits || [];

  const padrinos = useMemo(
    () => items.filter((i) => i.tipo === 'Padrino Tradicional'),
    [items]
  );
  const damas = useMemo(
    () => items.filter((i) => i.tipo === 'Dama de Honor'),
    [items]
  );

  const openCreate = () => {
    if (!isAuthenticated) return openLogin();
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      tipo: 'Padrino Tradicional',
      cantidad_personas: 1,
    });
    setDrawerOpen(true);
  };

  const openEdit = (record) => {
    if (!isAuthenticated) return openLogin();
    setEditing(record);
    form.setFieldsValue(record);
    setDrawerOpen(true);
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await api.cortejo.update({ id: editing.id, ...values });
        message.success('Cortejo actualizado');
      } else {
        await api.cortejo.create(values);
        message.success('Integrante agregado');
      }
      setDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAuthenticated) return openLogin();
    try {
      await api.cortejo.remove(id);
      message.success('Registro eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const renderList = (list) => (
    <List
      grid={{ gutter: 12, xs: 1, sm: 2, lg: 3 }}
      dataSource={list}
      renderItem={(item) => (
        <List.Item>
          <Card
            size="small"
            title={item.rol_o_titulo}
            extra={
              <Space size={4}>
                <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(item)} />
                <Popconfirm title="¿Eliminar?" onConfirm={() => handleDelete(item.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            }
          >
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <div>
                <Tag color={item.estatus === 'Asignado' ? 'green' : 'orange'}>
                  {item.estatus}
                </Tag>
                <Tag>{item.cantidad_personas} pers.</Tag>
              </div>
              <Typography.Text strong>
                {item.personas_asignadas || 'Sin asignar'}
              </Typography.Text>
              {item.obsequio_detalle && (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Obsequio: {item.obsequio_detalle}
                </Typography.Text>
              )}
              {item.kit_nombre && (
                <Tag color="purple" icon={<GiftOutlined />}>
                  {item.kit_nombre} ({formatMoney(item.kit_costo_unitario)}/u)
                </Tag>
              )}
            </Space>
          </Card>
        </List.Item>
      )}
    />
  );

  return (
    <Row gutter={[12, 12]}>
      <Col span={24}>
        <Row justify="space-between" align="middle">
          <Col>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Cortejo Nupcial
            </Typography.Title>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Agregar Rol / Persona
            </Button>
          </Col>
        </Row>
      </Col>

      <Col span={24}>
        <Tabs
          items={[
            {
              key: 'padrinos',
              label: `Padrinos Tradicionales (${padrinos.length})`,
              children: renderList(padrinos),
            },
            {
              key: 'damas',
              label: `Damas de Honor (${damas.length})`,
              children: renderList(damas),
            },
          ]}
        />
      </Col>

      <Drawer
        title={editing ? 'Editar Cortejo' : 'Nuevo Rol en Cortejo'}
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 400}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="tipo" label="Tipo" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'Padrino Tradicional', label: 'Padrino Tradicional' },
                { value: 'Dama de Honor', label: 'Dama de Honor' },
              ]}
            />
          </Form.Item>
          <Form.Item name="rol_o_titulo" label="Rol o Título" rules={[{ required: true }]}>
            <Input placeholder="Ej. Velación, Arras, Dama de Honor" />
          </Form.Item>
          <Form.Item name="personas_asignadas" label="Personas asignadas (vacío = Pendiente)">
            <Input placeholder="Ej. Tía Chela y Tío Gil" />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="cantidad_personas" label="Cantidad personas">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="obsequio_detalle" label="Obsequio / Detalle">
                <Input placeholder="Café, Vino, Proposal Box" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="kit_propuesta_id" label="Kit Proposal Box vinculado">
            <Select
              allowClear
              placeholder="Selecciona un kit"
              options={kits.map((k) => ({
                value: k.kit_id,
                label: `${k.nombre} (${formatMoney(k.costo_total_kit)})`,
              }))}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            Guardar
          </Button>
        </Form>
      </Drawer>
    </Row>
  );
}
