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
  List,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RSVP_COLORS = {
  Confirmado: 'green',
  Pendiente: 'gold',
  Cancelado: 'red',
};

export default function InvitadosPage({ data, onRefresh }) {
  const { message } = AntdApp.useApp();
  const { isAuthenticated, openLogin } = useAuth();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const [search, setSearch] = useState('');
  const [ladoFilter, setLadoFilter] = useState('TODOS');
  const [catFilter, setCatFilter] = useState('TODOS');
  const [rsvpFilter, setRsvpFilter] = useState('TODOS');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const items = data?.items || [];
  const resumen = data?.resumen || {};

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (ladoFilter !== 'TODOS' && item.lado !== ladoFilter) return false;
      if (catFilter !== 'TODOS' && item.categoria !== catFilter) return false;
      if (rsvpFilter !== 'TODOS' && item.estatus_rsvp !== rsvpFilter) return false;
      if (q) {
        const hay = `${item.nombre} ${item.mesa_asignada || ''} ${item.notas || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, ladoFilter, catFilter, rsvpFilter, search]);

  const openCreate = () => {
    if (!isAuthenticated) return openLogin();
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      lado: 'Diana',
      categoria: 'Mujer',
      estatus_rsvp: 'Pendiente',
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
        await api.invitados.update({ id: editing.id, ...values });
        message.success('Invitado actualizado');
      } else {
        await api.invitados.create(values);
        message.success('Invitado agregado');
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
      await api.invitados.remove(id);
      message.success('Invitado eliminado');
      await onRefresh();
    } catch (err) {
      message.error(err.message);
    }
  };

  const columns = [
    { title: 'Nombre', dataIndex: 'nombre', key: 'nombre' },
    {
      title: 'Lado',
      dataIndex: 'lado',
      key: 'lado',
      render: (v) => <Tag color={v === 'Diana' ? 'magenta' : 'blue'}>{v}</Tag>,
    },
    { title: 'Categoría', dataIndex: 'categoria', key: 'categoria' },
    { title: 'Mesa', dataIndex: 'mesa_asignada', key: 'mesa_asignada', render: (v) => v || '—' },
    {
      title: 'RSVP',
      dataIndex: 'estatus_rsvp',
      key: 'estatus_rsvp',
      render: (v) => <Tag color={RSVP_COLORS[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="¿Eliminar invitado?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Row gutter={[12, 12]}>
      <Col span={24}>
        <Row gutter={[8, 8]} align="middle" justify="space-between">
          <Col>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Invitados y RSVP
            </Typography.Title>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Agregar Invitado
            </Button>
          </Col>
        </Row>
      </Col>

      <Col xs={8} sm={4}>
        <Card size="small">
          <Statistic title="Estimados" value={Number(resumen.estimados || 0)} valueStyle={{ fontSize: 18 }} />
        </Card>
      </Col>
      <Col xs={8} sm={4}>
        <Card size="small">
          <Statistic title="Diana" value={Number(resumen.diana || 0)} valueStyle={{ fontSize: 18, color: '#c41d7f' }} />
        </Card>
      </Col>
      <Col xs={8} sm={4}>
        <Card size="small">
          <Statistic title="Johan" value={Number(resumen.johan || 0)} valueStyle={{ fontSize: 18, color: '#0958d9' }} />
        </Card>
      </Col>
      <Col xs={6} sm={3}>
        <Card size="small">
          <Statistic title="Hombres" value={Number(resumen.hombres || 0)} valueStyle={{ fontSize: 16 }} />
        </Card>
      </Col>
      <Col xs={6} sm={3}>
        <Card size="small">
          <Statistic title="Mujeres" value={Number(resumen.mujeres || 0)} valueStyle={{ fontSize: 16 }} />
        </Card>
      </Col>
      <Col xs={6} sm={3}>
        <Card size="small">
          <Statistic title="Niños" value={Number(resumen.ninos || 0)} valueStyle={{ fontSize: 16 }} />
        </Card>
      </Col>
      <Col xs={6} sm={3}>
        <Card size="small">
          <Statistic title="Confirm." value={Number(resumen.confirmados || 0)} valueStyle={{ fontSize: 16, color: '#2E7D32' }} />
        </Card>
      </Col>

      <Col span={24}>
        <Card size="small">
          <Row gutter={[8, 8]}>
            <Col xs={24} md={8}>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="Buscar por nombre, mesa o nota..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Col>
            <Col xs={8} md={5}>
              <Select
                style={{ width: '100%' }}
                value={ladoFilter}
                onChange={setLadoFilter}
                options={[
                  { value: 'TODOS', label: 'Lado: Todos' },
                  { value: 'Diana', label: 'Diana' },
                  { value: 'Johan', label: 'Johan' },
                ]}
              />
            </Col>
            <Col xs={8} md={6}>
              <Select
                style={{ width: '100%' }}
                value={catFilter}
                onChange={setCatFilter}
                options={[
                  { value: 'TODOS', label: 'Categoría: Todas' },
                  { value: 'Hombre', label: 'Hombre' },
                  { value: 'Mujer', label: 'Mujer' },
                  { value: 'Niño', label: 'Niño' },
                  { value: 'Sin identificar', label: 'Sin identificar' },
                ]}
              />
            </Col>
            <Col xs={8} md={5}>
              <Select
                style={{ width: '100%' }}
                value={rsvpFilter}
                onChange={setRsvpFilter}
                options={[
                  { value: 'TODOS', label: 'RSVP: Todos' },
                  { value: 'Pendiente', label: 'Pendiente' },
                  { value: 'Confirmado', label: 'Confirmado' },
                  { value: 'Cancelado', label: 'Cancelado' },
                ]}
              />
            </Col>
          </Row>
        </Card>
      </Col>

      <Col span={24}>
        {isMobile ? (
          <List
            dataSource={filteredItems}
            pagination={{ pageSize: 20, size: 'small' }}
            renderItem={(item) => (
              <Card size="small" style={{ marginBottom: 8 }}>
                <Row justify="space-between" align="middle">
                  <Col flex="1">
                    <Typography.Text strong>{item.nombre}</Typography.Text>
                    <div style={{ marginTop: 4 }}>
                      <Tag color={item.lado === 'Diana' ? 'magenta' : 'blue'}>{item.lado}</Tag>
                      <Tag>{item.categoria}</Tag>
                      <Tag color={RSVP_COLORS[item.estatus_rsvp]}>{item.estatus_rsvp}</Tag>
                      {item.mesa_asignada && <Tag color="cyan">Mesa {item.mesa_asignada}</Tag>}
                    </div>
                  </Col>
                  <Col>
                    <Space>
                      <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(item)} />
                      <Popconfirm title="¿Eliminar?" onConfirm={() => handleDelete(item.id)}>
                        <Button size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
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
            dataSource={filteredItems}
            size="small"
            pagination={{ pageSize: 25 }}
          />
        )}
      </Col>

      <Drawer
        title={editing ? 'Editar Invitado' : 'Nuevo Invitado'}
        placement={isMobile ? 'bottom' : 'right'}
        height={isMobile ? 'auto' : undefined}
        width={isMobile ? undefined : 400}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: 'Requerido' }]}>
            <Input placeholder="Ej. Tía Chela" />
          </Form.Item>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="lado" label="Lado" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'Diana', label: 'Diana' },
                    { value: 'Johan', label: 'Johan' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="categoria" label="Categoría" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'Hombre', label: 'Hombre' },
                    { value: 'Mujer', label: 'Mujer' },
                    { value: 'Niño', label: 'Niño' },
                    { value: 'Sin identificar', label: 'Sin identificar' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item name="estatus_rsvp" label="Estatus RSVP">
                <Select
                  options={[
                    { value: 'Pendiente', label: 'Pendiente' },
                    { value: 'Confirmado', label: 'Confirmado' },
                    { value: 'Cancelado', label: 'Cancelado' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="mesa_asignada" label="Mesa asignada">
                <Input placeholder="Ej. Mesa 4" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notas" label="Notas">
            <Input.TextArea rows={2} placeholder="Alergias, observaciones..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={saving}>
            {editing ? 'Guardar Cambios' : 'Agregar Invitado'}
          </Button>
        </Form>
      </Drawer>
    </Row>
  );
}
