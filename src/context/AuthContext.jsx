import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { App as AntdApp, Button, Drawer, Form, Input, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { api, getStoredToken, setOnUnauthorized, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { message } = AntdApp.useApp();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const logout = useCallback(() => {
    setStoredToken(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      logout();
      message.warning('Tu sesión expiró. Ingresa la contraseña maestra para continuar editando.');
    });

    const token = getStoredToken();
    if (!token) {
      setChecking(false);
      return;
    }

    api.auth
      .check()
      .then((res) => {
        if (res.authenticated) {
          setIsAuthenticated(true);
        } else {
          setStoredToken(null);
        }
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => setChecking(false));
  }, [logout, message]);

  const handleLogin = async ({ password }) => {
    setSubmitting(true);
    try {
      const res = await api.auth.login(password);
      setStoredToken(res.token);
      setIsAuthenticated(true);
      setLoginOpen(false);
      form.resetFields();
      message.success('Modo edición desbloqueado');
    } catch (err) {
      message.error(err.message || 'Contraseña incorrecta');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        checking,
        openLogin: () => setLoginOpen(true),
        logout,
      }}
    >
      {children}

      <Drawer
        title="Desbloquear Modo Edición"
        placement="bottom"
        height="auto"
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
      >
        <Typography.Paragraph type="secondary">
          Ingresa la contraseña maestra compartida para agregar, editar o eliminar registros.
        </Typography.Paragraph>
        <Form form={form} layout="vertical" onFinish={handleLogin}>
          <Form.Item
            name="password"
            label="Contraseña maestra"
            rules={[{ required: true, message: 'Ingresa la contraseña' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Contraseña"
              size="large"
              autoFocus
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Desbloquear Edición
          </Button>
        </Form>
      </Drawer>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
