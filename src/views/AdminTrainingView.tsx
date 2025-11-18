import React, { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Select, Space, Typography, Divider, Descriptions, Alert, Spin, notification, InputNumber, Radio } from 'antd'
import { 
  ControlOutlined, 
  VideoCameraOutlined, 
  RocketOutlined, 
  BarChartOutlined,
  ReloadOutlined,
  BookOutlined
} from '@ant-design/icons'
import { uploadTrainingVideo, triggerTraining, getTrainingStatus } from '../api'
import VideoRecorder from '../components/VideoRecorder'
import readingTexts from '../data/text.json'

const { Title, Paragraph, Text } = Typography
const { Option } = Select

const AdminTrainingView: React.FC = () => {
  // Upload form
  const [uploadForm] = Form.useForm()
  const [showRecorder, setShowRecorder] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadResult, setUploadResult] = useState<any>(null)
  const [selectedText, setSelectedText] = useState<any>(null)
  const [formData, setFormData] = useState<{ personName: string; dataType: string } | null>(null)

  // Trigger training
  const [triggerForm] = Form.useForm()
  const [triggerLoading, setTriggerLoading] = useState(false)
  const [triggerResult, setTriggerResult] = useState<any>(null)

  // Status
  const [statusResult, setStatusResult] = useState<any>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // Select random text on component mount
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * readingTexts.tematicas.length)
    setSelectedText(readingTexts.tematicas[randomIndex])
  }, [])

  const handleStartRecording = (values: any) => {
    setFormData(values)
    setShowRecorder(true)
    // Select a new random text for each recording
    const randomIndex = Math.floor(Math.random() * readingTexts.tematicas.length)
    setSelectedText(readingTexts.tematicas[randomIndex])
  }

  const handleRecordingComplete = async (videoBlob: Blob) => {
    if (!formData) return

    setUploadLoading(true)

    try {
      const res = await uploadTrainingVideo('', formData.personName, videoBlob, formData.dataType)
      setUploadResult(res)
      setShowRecorder(false)
      
      notification.success({
        message: 'Video Procesado',
        description: `${res.files_saved} archivos guardados exitosamente`,
        placement: 'topRight'
      })
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || 'Error desconocido'
      notification.error({
        message: 'Error al Procesar Video',
        description: errorMsg,
        placement: 'topRight',
        duration: 5
      })
      setShowRecorder(false)
    } finally {
      setUploadLoading(false)
    }
  }

  const handleTrigger = async (values: any) => {
    setTriggerLoading(true)

    try {
      const res = await triggerTraining('', values)
      setTriggerResult(res)
      
      notification.success({
        message: 'Entrenamiento Iniciado',
        description: `Training ID: ${res.training_id}`,
        placement: 'topRight'
      })
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || 'Error desconocido'
      notification.error({
        message: 'Error al Iniciar Entrenamiento',
        description: errorMsg,
        placement: 'topRight',
        duration: 5
      })
    } finally {
      setTriggerLoading(false)
    }
  }

  const handleStatus = async () => {
    setStatusLoading(true)

    try {
      const res = await getTrainingStatus('')
      setStatusResult(res)
      
      if (res.status === 'no_training') {
        notification.info({
          message: 'Sin Entrenamiento Activo',
          description: 'No hay sesiones de entrenamiento en progreso',
          placement: 'topRight'
        })
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || 'Error desconocido'
      notification.error({
        message: 'Error al Consultar Estado',
        description: errorMsg,
        placement: 'topRight',
        duration: 5
      })
    } finally {
      setStatusLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <ControlOutlined style={{ fontSize: '48px', color: '#f5222d', marginBottom: '16px' }} />
            <Title level={2}>Panel de Administración - Entrenamiento de Modelos</Title>
            <Paragraph>
              Sube videos de entrenamiento y entrena los modelos de reconocimiento facial y de voz
            </Paragraph>
          </div>

          <Alert
            message="Endpoints sin Autenticación"
            description="Los endpoints de entrenamiento están abiertos para facilitar las pruebas. No se requiere token de administrador."
            type="info"
            showIcon
          />

          <Divider orientation="left">
            <VideoCameraOutlined /> 1. Subir Video de Entrenamiento
          </Divider>

          {!showRecorder && !uploadLoading && (
            <Card type="inner">
              <Form
                form={uploadForm}
                layout="vertical"
                onFinish={handleStartRecording}
                initialValues={{ dataType: 'both' }}
              >
                <Form.Item
                  label="Nombre de la Persona"
                  name="personName"
                  rules={[
                    { required: true, message: 'Por favor ingresa el nombre' },
                    { pattern: /^[a-zA-Z0-9_-]+$/, message: 'Solo letras, números, guiones y guiones bajos' }
                  ]}
                  tooltip="Identificador único para esta persona en el entrenamiento"
                >
                  <Input 
                    placeholder="john_doe" 
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  label="Tipo de Datos a Extraer"
                  name="dataType"
                  rules={[{ required: true, message: 'Selecciona el tipo de datos' }]}
                >
                  <Radio.Group size="large">
                    <Radio.Button value="facial">Solo Facial</Radio.Button>
                    <Radio.Button value="voice">Solo Voz</Radio.Button>
                    <Radio.Button value="both">Ambos (Facial + Voz)</Radio.Button>
                  </Radio.Group>
                </Form.Item>

                <Alert
                  message="Duración del Video"
                  description="Mínimo 30 segundos requerido. Puedes grabar hasta 60 segundos para mejor calidad del modelo."
                  type="warning"
                  showIcon
                  style={{ marginBottom: '16px' }}
                />

                <Form.Item>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    icon={<VideoCameraOutlined />}
                    size="large"
                    block
                  >
                    Continuar con Video (30-60s)
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          )}

          {showRecorder && selectedText && (
            <div>
              <Card 
                type="inner" 
                title={<Space><BookOutlined /> Texto de Lectura</Space>}
                style={{ marginBottom: '16px' }}
              >
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                    {selectedText.categoria}
                  </Text>
                  <Title level={4} style={{ margin: '8px 0' }}>
                    {selectedText.titulo}
                  </Title>
                  <Text type="secondary">
                    Tiempo estimado de lectura: {selectedText.tiempo_lectura}
                  </Text>
                  <Divider style={{ margin: '12px 0' }} />
                  <Paragraph style={{ fontSize: '15px', lineHeight: '1.8', textAlign: 'justify' }}>
                    {selectedText.texto}
                  </Paragraph>
                  <Alert
                    message="Instrucciones"
                    description="Lee este texto en voz alta mirando a la cámara. Mueve tu cabeza suavemente para capturar diferentes ángulos. Graba mínimo 30 segundos."
                    type="info"
                    showIcon
                    style={{ marginTop: '12px' }}
                  />
                </Space>
              </Card>

              <VideoRecorder
                duration={60}
                minDuration={30}
                countdownSeconds={3}
                allowManualStop={true}
                onRecordingComplete={handleRecordingComplete}
                onCancel={() => {
                  setShowRecorder(false)
                  setFormData(null)
                }}
              />
            </div>
          )}

          {uploadLoading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" />
              <Paragraph style={{ marginTop: '16px' }}>
                Procesando video y extrayendo datos biométricos...
              </Paragraph>
            </div>
          )}

          {uploadResult && !uploadResult.error && (
            <Alert
              message="Video Procesado Exitosamente"
              description={
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Persona">{uploadResult.person_name}</Descriptions.Item>
                  <Descriptions.Item label="Tipo de datos">{uploadResult.data_type}</Descriptions.Item>
                  <Descriptions.Item label="Archivos guardados">{uploadResult.files_saved}</Descriptions.Item>
                  <Descriptions.Item label="Ubicación">
                    {uploadResult.saved_to?.map((path: string, i: number) => (
                      <div key={i}><Text code>{path}</Text></div>
                    ))}
                  </Descriptions.Item>
                </Descriptions>
              }
              type="success"
              showIcon
              closable
              onClose={() => {
                setUploadResult(null)
                uploadForm.resetFields()
              }}
            />
          )}

          <Divider orientation="left">
            <RocketOutlined /> 2. Iniciar Entrenamiento
          </Divider>

          <Card type="inner">
            <Form
              form={triggerForm}
              layout="vertical"
              onFinish={handleTrigger}
              initialValues={{
                model_type: 'both',
                epochs: 50,
                batch_size: 32,
                learning_rate: 0.001,
                loss_type: 'triplet'
              }}
            >
              <Form.Item
                label="Modelo a Entrenar"
                name="model_type"
                rules={[{ required: true, message: 'Selecciona el modelo' }]}
              >
                <Radio.Group size="large">
                  <Radio.Button value="facial">Solo Facial</Radio.Button>
                  <Radio.Button value="voice">Solo Voz</Radio.Button>
                  <Radio.Button value="both">Ambos Modelos</Radio.Button>
                </Radio.Group>
              </Form.Item>

              <Space size="large" style={{ width: '100%' }} wrap>
                <Form.Item
                  label="Épocas"
                  name="epochs"
                  tooltip="Número de veces que el modelo verá todos los datos (1-500)"
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber min={1} max={500} size="large" style={{ width: '120px' }} />
                </Form.Item>

                <Form.Item
                  label="Batch Size"
                  name="batch_size"
                  tooltip="Cantidad de muestras procesadas simultáneamente (1-256)"
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber min={1} max={256} size="large" style={{ width: '120px' }} />
                </Form.Item>

                <Form.Item
                  label="Learning Rate"
                  name="learning_rate"
                  tooltip="Tasa de aprendizaje (0.00001-0.1)"
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber 
                    min={0.00001} 
                    max={0.1} 
                    step={0.0001} 
                    size="large" 
                    style={{ width: '140px' }}
                  />
                </Form.Item>

                <Form.Item
                  label="Función de Pérdida"
                  name="loss_type"
                  style={{ marginBottom: 0 }}
                >
                  <Select size="large" style={{ width: '150px' }}>
                    <Option value="triplet">Triplet Loss</Option>
                    <Option value="contrastive">Contrastive Loss</Option>
                  </Select>
                </Form.Item>
              </Space>

              <Alert
                message="El entrenamiento se ejecutará en segundo plano"
                description="Puedes consultar el progreso en la sección de estado. El tiempo estimado depende del hardware y cantidad de datos."
                type="info"
                showIcon
                style={{ margin: '16px 0' }}
              />

              <Form.Item style={{ marginBottom: 0, marginTop: '16px' }}>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<RocketOutlined />}
                  size="large"
                  loading={triggerLoading}
                  block
                >
                  Iniciar Entrenamiento
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {triggerResult && !triggerResult.error && (
            <Alert
              message="Entrenamiento Iniciado"
              description={
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Text>Training ID: <Text code>{triggerResult.training_id}</Text></Text>
                  <Text>Tipo de modelo: <Text strong>{triggerResult.model_type}</Text></Text>
                  <Divider style={{ margin: '8px 0' }} />
                  {triggerResult.models?.map((model: any, i: number) => (
                    <div key={i}>
                      <Text>
                        {model.model}: <Text type="success">{model.status}</Text> 
                        {' '}(PID: {model.process_id})
                      </Text>
                    </div>
                  ))}
                </Space>
              }
              type="success"
              showIcon
              closable
              onClose={() => setTriggerResult(null)}
            />
          )}

          <Divider orientation="left">
            <BarChartOutlined /> 3. Consultar Estado del Entrenamiento
          </Divider>

          <Card type="inner">
            <Button
              icon={<BarChartOutlined />}
              size="large"
              loading={statusLoading}
              onClick={handleStatus}
              block
            >
              Consultar Estado
            </Button>

            {statusResult && (
              <div style={{ marginTop: '16px' }}>
                {statusResult.status === 'no_training' ? (
                  <Alert
                    message="Sin Entrenamiento Activo"
                    description="No hay sesiones de entrenamiento en progreso actualmente"
                    type="info"
                    showIcon
                  />
                ) : (
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    {statusResult.models?.map((model: any, i: number) => (
                      <Card 
                        key={i}
                        type="inner" 
                        title={`${model.model.toUpperCase()} Model`}
                        extra={<Text type={model.status === 'training' ? 'success' : 'secondary'}>{model.status}</Text>}
                      >
                        <Descriptions column={2} size="small">
                          <Descriptions.Item label="Training ID">
                            <Text code>{model.training_id}</Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Progreso">
                            <Text strong>{model.progress?.toFixed(1)}%</Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Época Actual">
                            {model.current_epoch} / {model.total_epochs}
                          </Descriptions.Item>
                          <Descriptions.Item label="Loss Actual">
                            <Text code>{model.current_loss?.toFixed(4)}</Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Mejor Loss">
                            <Text code type="success">{model.best_loss?.toFixed(4)}</Text>
                          </Descriptions.Item>
                          <Descriptions.Item label="Muestras">
                            {model.samples_trained} / {model.total_samples}
                          </Descriptions.Item>
                          {model.started_at && (
                            <Descriptions.Item label="Inicio">
                              {new Date(model.started_at).toLocaleString()}
                            </Descriptions.Item>
                          )}
                          {model.estimated_completion && (
                            <Descriptions.Item label="Finalización estimada">
                              {new Date(model.estimated_completion).toLocaleString()}
                            </Descriptions.Item>
                          )}
                        </Descriptions>
                      </Card>
                    ))}
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={handleStatus}
                      loading={statusLoading}
                    >
                      Actualizar Estado
                    </Button>
                  </Space>
                )}
              </div>
            )}
          </Card>

          <Card type="inner" style={{ backgroundColor: '#f0f2f5' }}>
            <Title level={4}>📚 Flujo de Entrenamiento</Title>
            <Space direction="vertical">
              <Text>1️⃣ Subir videos de entrenamiento (mínimo 30s, máximo 60s)</Text>
              <Text>2️⃣ Lee el texto proporcionado mientras grabas</Text>
              <Text>3️⃣ Repetir para cada persona (recomendado: 5-10 videos por persona)</Text>
              <Text>4️⃣ Iniciar entrenamiento con los parámetros deseados</Text>
              <Text>5️⃣ Monitorear progreso con el botón "Consultar Estado"</Text>
              <Text>6️⃣ Los modelos entrenados se cargarán automáticamente</Text>
            </Space>
          </Card>
        </Space>
      </Card>
    </div>
  )
}

export default AdminTrainingView
