import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle, Send, BarChart3, Plus, Download, Upload, Trash2, Edit } from 'lucide-react';

// FUNÇÃO HELPER: Hook customizado para salvar/ler do localStorage
function usePersistentState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : defaultValue;
    } catch (error) {
      console.error(`Erro ao carregar ${key} do localStorage:`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`Erro ao salvar ${key} no localStorage:`, error);
    }
  }, [key, state]);

  return [state, setState];
}

// O nome da função mudou para "App" para funcionar com o index.js
export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [tipoRonda, setTipoRonda] = useState(null);
  const [novoDoutor, setNovoDoutor] = useState('');
  const [editandoDoutor, setEditandoDoutor] = useState(null);
  const [novoNomeDoutor, setNovoNomeDoutor] = useState('');
  
  // Estados persistentes
  const [rondas, setRondas] = usePersistentState('rondaApp_rondas', []);
  const [logoUrl, setLogoUrl] = usePersistentState('rondaApp_logoUrl', '');
  const [doutores, setDoutores] = usePersistentState('rondaApp_doutores', [
    'VAZIO', 'Dr. Lazaro', 'Dr. Bianca', 'Dr. Felipe', 'Dr. Mateus',
    'Dr. Leonardo', 'Dr. Marina', 'Dr. Monica', 'Dr. Luciano', 'Dr. Marcius'
  ]);

  const [formData, setFormData] = useState({
    responsavel: '',
    dataRonda: new Date().toISOString().split('T')[0],
    horaRonda: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    consultorioDados: {},
    setores: {},
    temperatura: '22.1',
    tempObservacoes: '',
    paineisTotens: null,
    painelObservacoes: '',
    observacoes: ''
  });

  const consultoriosAdulto = ['Consultorio 01', 'Consultorio 02', 'Consultorio 03', 'Consultorio 04', 'Consultorio 05', 'Consultorio 06', 'Consultorio 07', 'Consultorio 08', 'Consultorio 09', 'Consultorio 10', 'Consultorio 11'];
  const consultoriosInfantil = ['Consultorio 01', 'Consultorio 02', 'Consultorio 03'];
  const setoresEspeciais = ['Consultorios do PS', 'Command Center', 'Sala Vermelha', 'Farmacia Central'];

  const consultoriosAtivos = tipoRonda === 'adulto' ? consultoriosAdulto : consultoriosInfantil;

  // Inicializar dados dos consultórios quando o tipo de ronda é definido
  useEffect(() => {
    if (tipoRonda && currentScreen === 'ronda') {
      const ativos = tipoRonda === 'adulto' ? consultoriosAdulto : consultoriosInfantil;
      const newData = {};
      
      ativos.forEach(cons => {
        newData[cons] = formData.consultorioDados[cons] || { 
          maquina: null, 
          ocupacao: 'VAZIO', 
          obs: '' 
        };
      });
      
      setFormData(prev => ({
        ...prev,
        consultorioDados: newData
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoRonda, currentScreen]);

  // Carregar dados da última ronda do mesmo tipo
  const carregarUltimaRonda = (tipo) => {
    const ultimaRonda = rondas.find(r => r.tipo === tipo);
    if (ultimaRonda && window.confirm('Deseja carregar os dados da última ronda?')) {
      setFormData({
        ...ultimaRonda,
        dataRonda: new Date().toISOString().split('T')[0],
        horaRonda: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      });
    } else {
      // Se não carregar, limpa o formulário
      setFormData({
        responsavel: formData.responsavel,
        dataRonda: new Date().toISOString().split('T')[0],
        horaRonda: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        consultorioDados: {},
        setores: {},
        temperatura: '22.1',
        tempObservacoes: '',
        paineisTotens: null,
        painelObservacoes: '',
        observacoes: ''
      });
    }
  };

  const iniciarRonda = (tipo) => {
    setTipoRonda(tipo);
    setCurrentScreen('ronda');
    carregarUltimaRonda(tipo);
  };

  const atualizarConsultorio = (consultorio, campo, valor) => {
    setFormData({
      ...formData,
      consultorioDados: {
        ...formData.consultorioDados,
        [consultorio]: {
          ...formData.consultorioDados[consultorio],
          [campo]: valor
        }
      }
    });
  };

  const atualizarSetor = (setor, campo, valor) => {
    setFormData({
      ...formData,
      setores: {
        ...formData.setores,
        [setor]: {
          ...formData.setores[setor],
          [campo]: valor
        }
      }
    });
  };

  // Gestão completa de doutores
  const adicionarDoutor = () => {
    if (novoDoutor.trim() && !doutores.includes(novoDoutor.trim())) {
      setDoutores([...doutores, novoDoutor.trim()]);
      setNovoDoutor('');
    }
  };

  const editarDoutor = (doutorAntigo) => {
    if (novoNomeDoutor.trim() && !doutores.includes(novoNomeDoutor.trim())) {
      setDoutores(doutores.map(d => d === doutorAntigo ? novoNomeDoutor.trim() : d));
      setEditandoDoutor(null);
      setNovoNomeDoutor('');
    }
  };

  const removerDoutor = (doutor) => {
    if (doutor && doutor !== 'VAZIO' && window.confirm(`Remover ${doutor}?`)) {
      setDoutores(doutores.filter(d => d !== doutor));
    }
  };

  // Exportar e importar dados
  const exportarDados = () => {
    const dados = {
      rondas,
      doutores,
      logoUrl,
      exportadoEm: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-ronda-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importarDados = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const dados = JSON.parse(e.target.result);
          if (window.confirm('Deseja importar os dados? Isso substituirá os dados atuais.')) {
            if (dados.rondas) setRondas(dados.rondas);
            if (dados.doutores) setDoutores(dados.doutores);
            if (dados.logoUrl) setLogoUrl(dados.logoUrl);
            alert('Dados importados com sucesso!');
          }
        } catch (error) {
          alert('Erro ao importar dados. Arquivo inválido.');
        }
      };
      reader.readAsText(file);
    }
    event.target.value = '';
  };

  // Limpar histórico
  const limparHistorico = () => {
    if (window.confirm('Deseja limpar todo o histórico de rondas?')) {
      setRondas([]);
    }
  };

  const finalizarRonda = () => {
    if (!formData.responsavel.trim()) {
      alert('Por favor, informe o responsável pela ronda.');
      return;
    }

    const novaRonda = {
      id: Date.now(),
      tipo: tipoRonda,
      data: formData.dataRonda,
      hora: formData.horaRonda,
      responsavel: formData.responsavel,
      consultorioDados: formData.consultorioDados,
      setores: formData.setores,
      temperatura: formData.temperatura,
      tempObservacoes: formData.tempObservacoes,
      paineisTotens: formData.paineisTotens,
      painelObservacoes: formData.painelObservacoes,
      observacoes: formData.observacoes,
      timestamp: new Date().toISOString()
    };
    
    setRondas([novaRonda, ...rondas]);
    setCurrentScreen('resumo');
  };

  const gerarMensagemWhatsApp = (ronda) => {
    let msg = 'RONDA HSLS - ' + ronda.hora + '\n';
    msg += 'Data: ' + ronda.data + '\n';
    msg += 'Responsavel: ' + ronda.responsavel + '\n\n';

    msg += ronda.tipo.toUpperCase() + ':\n';
    Object.entries(ronda.consultorioDados).forEach(([cons, dados]) => {
      const status = dados.maquina === true ? '✅ OK' : (dados.maquina === false ? '❌ PROBLEMA' : '➖ N/A');
      const ocupacao = dados.ocupacao || 'VAZIO';
      msg += `• ${cons}: ${ocupacao} - MAQUINA ${status}`;
      if (dados.obs) msg += ' | Obs: ' + dados.obs;
      msg += '\n';
    });

    msg += '\nSetores Principais:\n';
    Object.entries(ronda.setores).forEach(([setor, dados]) => {
      const status = dados.status === true ? '✅ OK' : (dados.status === false ? '❌ PROBLEMA' : '➖ N/A');
      msg += `• ${setor}: ${status}`;
      if (dados.obs) msg += ' | Obs: ' + dados.obs;
      msg += '\n';
    });

    msg += '\nPaineis e Totens: ' + (ronda.paineisTotens === true ? '✅ Funcionando' : (ronda.paineisTotens === false ? '❌ Problema' : '➖ N/A'));
    if (ronda.painelObservacoes) msg += ' | Obs: ' + ronda.painelObservacoes;
    msg += '\n';
    
    msg += 'Temperatura: ' + ronda.temperatura + '°C';
    if (ronda.tempObservacoes) msg += ' | Obs: ' + ronda.tempObservacoes;
    msg += '\n';
    
    if (ronda.observacoes) {
      msg += '\nObservacoes: ' + ronda.observacoes + '\n';
    }
    
    msg += '\nAtenciosamente,\n' + ronda.responsavel;
    
    return msg;
  };

  const copiarParaArea = (texto) => {
    navigator.clipboard.writeText(texto).then(() => {
      alert('Mensagem copiada para a área de transferência!');
    }).catch(() => {
      alert('Erro ao copiar mensagem.');
    });
  };

  const enviarWhatsApp = () => {
    if (!formData.responsavel.trim()) {
      alert('Por favor, informe o responsável antes de enviar.');
      return;
    }
    
    const rondaParaEnviar = {
      ...formData,
      tipo: tipoRonda
    };

    const msg = gerarMensagemWhatsApp(rondaParaEnviar);
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Estatísticas
  const estatisticas = {
    totalRondas: rondas.length,
    rondasAdulto: rondas.filter(r => r.tipo === 'adulto').length,
    rondasInfantil: rondas.filter(r => r.tipo === 'infantil').length,
    ultimaRonda: rondas[0] ? new Date(rondas[0].timestamp).toLocaleDateString('pt-BR') : 'Nenhuma'
  };

  // Tela Home
  if (currentScreen === 'home') {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom right, #3b82f6, #1e40af)',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" style={{ height: '96px', margin: '0 auto 4px', objectFit: 'contain' }} />
            ) : (
              <div style={{ 
                height: '96px', 
                margin: '0 auto 16px', 
                backgroundColor: 'rgba(255,255,255,0.1)', 
                borderRadius: '12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                border: '2px solid rgba(255,255,255,0.2)' 
              }}>
                <span style={{ color: '#e0e7ff', fontSize: '14px' }}>Logo não adicionada</span>
              </div>
            )}
          </div>
          
          <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: 'white', marginBottom: '8px', textAlign: 'center' }}>RONDA DIARIA</h1>
          <p style={{ color: '#c7d2fe', textAlign: 'center', marginBottom: '32px' }}>Sistema de Verificação</p>

          <div style={{ 
            backgroundColor: 'rgba(0,0,0,0.2)', 
            borderRadius: '12px', 
            padding: '16px', 
            marginBottom: '24px', 
            color: 'white' 
          }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>Estatísticas</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '14px' }}>
              <div>Total: {estatisticas.totalRondas}</div>
              <div>Adulto: {estatisticas.rondasAdulto}</div>
              <div>Infantil: {estatisticas.rondasInfantil}</div>
              <div>Última: {estatisticas.ultimaRonda}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button
              onClick={() => setCurrentScreen('configuracoes')}
              style={{ 
                width: '100%', 
                background: 'linear-gradient(to right, #f59e0b, #d97706)', 
                color: 'white', 
                padding: '12px', 
                borderRadius: '12px', 
                fontWeight: 'bold', 
                fontSize: '18px', 
                border: 'none', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <BarChart3 size={20} />
              CONFIGURAÇÕES
            </button>

            <button
              onClick={() => iniciarRonda('adulto')}
              style={{ 
                width: '100%', 
                background: 'linear-gradient(to right, #22c55e, #16a34a)', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '12px', 
                fontWeight: 'bold', 
                fontSize: '18px', 
                border: 'none', 
                cursor: 'pointer'
              }}
            >
              RONDA ADULTO
            </button>

            <button
              onClick={() => iniciarRonda('infantil')}
              style={{ 
                width: '100%', 
                background: 'linear-gradient(to right, #ec4899, #db2777)', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '12px', 
                fontWeight: 'bold', 
                fontSize: '18px', 
                border: 'none', 
                cursor: 'pointer'
              }}
            >
              RONDA INFANTIL
            </button>

            <button
              onClick={() => setCurrentScreen('historico')}
              style={{ 
                width: '100%', 
                background: 'linear-gradient(to right, #a855f7, #9333ea)', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '12px', 
                fontWeight: 'bold', 
                fontSize: '18px', 
                border: 'none', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <BarChart3 size={20} />
              HISTÓRICO
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'configuracoes') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '16px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '896px', margin: '0 auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>CONFIGURAÇÕES</h2>

            <div style={{ 
              marginBottom: '32px', 
              padding: '24px', 
              backgroundColor: '#f9fafb', 
              borderRadius: '12px', 
              border: '2px dashed #d1d5db' 
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Logo do Hospital</h3>
              
              {logoUrl && (
                <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                  <img src={logoUrl} alt="Logo" style={{ height: '128px', margin: '0 auto 16px', objectFit: 'contain' }} />
                  <button
                    onClick={() => setLogoUrl('')}
                    style={{ color: '#dc2626', fontSize: '14px', fontWeight: '600', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Remover logo
                  </button>
                </div>
              )}

              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Cole a URL da logo aqui:</label>
              <input
                type="text"
                placeholder="https://exemplo.com/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '12px', marginBottom: '12px', fontSize: '14px' }}
              />
            </div>

            <div style={{ 
              marginBottom: '32px', 
              padding: '24px', 
              backgroundColor: '#f9fafb', 
              borderRadius: '12px', 
              border: '1px solid #e5e7eb' 
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Gestão de Doutores</h3>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Adicionar Doutor:</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Nome do doutor"
                    value={novoDoutor}
                    onChange={(e) => setNovoDoutor(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') adicionarDoutor(); }}
                    style={{ flex: '1', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px' }}
                  />
                  <button
                    onClick={adicionarDoutor}
                    style={{ 
                      backgroundColor: '#16a34a', 
                      color: 'white', 
                      padding: '0 16px', 
                      borderRadius: '8px', 
                      fontWeight: 'bold', 
                      fontSize: '14px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '4px', 
                      border: 'none', 
                      cursor: 'pointer' 
                    }}
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>
              </div>

              <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Doutores Cadastrados:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {doutores.map((doutor, index) => (
                    <div key={doutor} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        backgroundColor: 'white', 
                        padding: '8px', 
                        borderRadius: '8px', 
                        border: '1px solid #e5e7eb' 
                      }}>
                      {editandoDoutor === doutor ? (
                        <div style={{ display: 'flex', gap: '8px', flex: '1' }}>
                          <input
                            type="text"
                            value={novoNomeDoutor}
                            onChange={(e) => setNovoNomeDoutor(e.target.value)}
                            style={{ flex: '1', border: '1px solid #d1d5db', borderRadius: '8px', padding: '4px', fontSize: '14px' }}
                          />
                          <button
                            onClick={() => editarDoutor(doutor)}
                            style={{ backgroundColor: '#16a34a', color: 'white', padding: '0 8px', borderRadius: '8px', fontSize: '12px', border: 'none', cursor: 'pointer' }}
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => {
                              setEditandoDoutor(null);
                              setNovoNomeDoutor('');
                            }}
                            style={{ backgroundColor: '#6b7280', color: 'white', padding: '0 8px', borderRadius: '8px', fontSize: '12px', border: 'none', cursor: 'pointer' }}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <>
                          <span style={{ color: index === 0 ? '#6b7280' : 'black' }}>
                            {doutor} {index === 0 && "(Padrão para vazio)"}
                          </span>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            {index > 0 && (
                              <>
                                <button
                                  onClick={() => {
                                    setEditandoDoutor(doutor);
                                    setNovoNomeDoutor(doutor);
                                  }}
                                  style={{ color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  onClick={() => removerDoutor(doutor)}
                                  style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ 
              marginBottom: '32px', 
              padding: '24px', 
              backgroundColor: '#f9fafb', 
              borderRadius: '12px', 
              border: '1px solid #e5e7eb' 
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Backup de Dados</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <button
                  onClick={exportarDados}
                  style={{ 
                    backgroundColor: '#16a34a', 
                    color: 'white', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    fontWeight: 'bold', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '8px', 
                    border: 'none', 
                    cursor: 'pointer' 
                  }}
                >
                  <Download size={20} />
                  EXPORTAR
                </button>
                
                <label style={{ 
                    backgroundColor: '#2563eb', 
                    color: 'white', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    fontWeight: 'bold', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '8px', 
                    cursor: 'pointer' 
                  }}>
                  <Upload size={20} />
                  IMPORTAR
                  <input
                    type="file"
                    accept=".json"
                    onChange={importarDados}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={() => setCurrentScreen('home')}
                style={{ 
                    flex: '1', 
                    backgroundColor: '#2563eb', 
                    color: 'white', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    fontWeight: 'bold', 
                    border: 'none', 
                    cursor: 'pointer' 
                  }}
              >
                VOLTAR
              </button>
              <button
                onClick={limparHistorico}
                style={{ 
                    flex: '1', 
                    backgroundColor: '#dc2626', 
                    color: 'white', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    fontWeight: 'bold', 
                    border: 'none', 
                    cursor: 'pointer' 
                  }}
              >
                LIMPAR HISTÓRICO
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'ronda') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '16px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>RONDA HSLS - {formData.horaRonda}</h2>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: window.innerWidth >= 768 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(1, minmax(0, 1fr))',
              gap: '16px', 
              marginBottom: '24px', 
              backgroundColor: '#f9fafb', 
              padding: '16px', 
              borderRadius: '12px' 
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Data</label>
                <input
                  type="date"
                  value={formData.dataRonda}
                  onChange={(e) => setFormData({ ...formData, dataRonda: e.target.value })}
                  style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Horario</label>
                <input
                  type="time"
                  value={formData.horaRonda}
                  onChange={(e) => setFormData({ ...formData, horaRonda: e.target.value })}
                  style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Responsavel *</label>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={formData.responsavel}
                  onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
                  style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px' }}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Consultorios {tipoRonda === 'adulto' ? 'Adulto' : 'Infantil'}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {consultoriosAtivos.map(consultorio => (
                  <div key={consultorio} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', backgroundColor: '#f9fafb' }}>
                    <div style={{ fontWeight: '600', marginBottom: '12px' }}>{consultorio}</div>
                    
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: window.innerWidth >= 768 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(1, minmax(0, 1fr))',
                      gap: '12px', 
                      marginBottom: '12px' 
                    }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Doutor</label>
                        <select
                          value={formData.consultorioDados[consultorio]?.ocupacao || 'VAZIO'}
                          onChange={(e) => atualizarConsultorio(consultorio, 'ocupacao', e.target.value)}
                          style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px', fontWeight: '600', backgroundColor: 'white' }}
                        >
                          {doutores.map(doutor => (
                            <option key={doutor} value={doutor}>{doutor}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Maquina</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => atualizarConsultorio(consultorio, 'maquina', true)}
                            style={{ 
                              flex: '1', 
                              padding: '8px', 
                              borderRadius: '8px', 
                              fontWeight: 'bold', 
                              fontSize: '12px', 
                              border: 'none', 
                              cursor: 'pointer',
                              backgroundColor: formData.consultorioDados[consultorio]?.maquina === true ? '#10b981' : '#e5e7eb',
                              color: formData.consultorioDados[consultorio]?.maquina === true ? 'white' : 'black'
                            }}
                          >
                            OK
                          </button>
                          <button
                            onClick={() => atualizarConsultorio(consultorio, 'maquina', false)}
                            style={{ 
                              flex: '1', 
                              padding: '8px', 
                              borderRadius: '8px', 
                              fontWeight: 'bold', 
                              fontSize: '12px', 
                              border: 'none', 
                              cursor: 'pointer',
                              backgroundColor: formData.consultorioDados[consultorio]?.maquina === false ? '#ef4444' : '#e5e7eb',
                              color: formData.consultorioDados[consultorio]?.maquina === false ? 'white' : 'black'
                            }}
                          >
                            PROBLEMA
                          </button>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Obs</label>
                        <input
                          type="text"
                          placeholder="Observacao"
                          value={formData.consultorioDados[consultorio]?.obs || ''}
                          onChange={(e) => atualizarConsultorio(consultorio, 'obs', e.target.value)}
                          style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '32px', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Setores</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {setoresEspeciais.map(setor => (
                  <div key={setor} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', backgroundColor: '#f9fafb' }}>
                    <div style={{ fontWeight: '600', marginBottom: '12px' }}>{setor}</div>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: window.innerWidth >= 768 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(1, minmax(0, 1fr))',
                      gap: '12px' 
                    }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Status</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => atualizarSetor(setor, 'status', true)}
                            style={{ 
                              flex: '1', 
                              padding: '8px', 
                              borderRadius: '8px', 
                              fontWeight: 'bold', 
                              fontSize: '12px', 
                              border: 'none', 
                              cursor: 'pointer',
                              backgroundColor: formData.setores[setor]?.status === true ? '#10b981' : '#e5e7eb',
                              color: formData.setores[setor]?.status === true ? 'white' : 'black'
                            }}
                          >
                            OK
                          </button>
                          <button
                            onClick={() => atualizarSetor(setor, 'status', false)}
                            style={{ 
                              flex: '1', 
                              padding: '8px', 
                              borderRadius: '8px', 
                              fontWeight: 'bold', 
                              fontSize: '12px', 
                              border: 'none', 
                              cursor: 'pointer',
                              backgroundColor: formData.setores[setor]?.status === false ? '#ef4444' : '#e5e7eb',
                              color: formData.setores[setor]?.status === false ? 'white' : 'black'
                            }}
                          >
                            PROBLEMA
                          </button>
                        </div>
                      </div>
                      <div style={{ gridColumn: window.innerWidth >= 768 ? 'span 2 / span 2' : 'auto' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Obs</label>
                        <input
                          type="text"
                          placeholder="Observacao"
                          value={formData.setores[setor]?.obs || ''}
                          onChange={(e) => atualizarSetor(setor, 'obs', e.target.value)}
                          style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '32px', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Paineis e Totens</h3>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', backgroundColor: '#f9fafb' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px' }}>Status</label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <button
                      onClick={() => setFormData({ ...formData, paineisTotens: true })}
                      style={{ 
                        flex: '1', 
                        padding: '8px', 
                        borderRadius: '8px', 
                        fontWeight: 'bold', 
                        border: 'none', 
                        cursor: 'pointer',
                        backgroundColor: formData.paineisTotens === true ? '#10b981' : '#e5e7eb',
                        color: formData.paineisTotens === true ? 'white' : 'black'
                      }}
                    >
                      FUNCIONANDO
                    </button>
                    <button
                      onClick={() => setFormData({ ...formData, paineisTotens: false })}
                      style={{ 
                        flex: '1', 
                        padding: '8px', 
                        borderRadius: '8px', 
                        fontWeight: 'bold', 
                        border: 'none', 
                        cursor: 'pointer',
                        backgroundColor: formData.paineisTotens === false ? '#ef4444' : '#e5e7eb',
                        color: formData.paineisTotens === false ? 'white' : 'black'
                      }}
                    >
                      PROBLEMA
                    </button>
                  </div>
                </div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Obs</label>
                <input
                  type="text"
                  placeholder="Observacao"
                  value={formData.painelObservacoes}
                  onChange={(e) => setFormData({ ...formData, painelObservacoes: e.target.value })}
                  style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '32px', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Temperatura Data Center</h3>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', backgroundColor: '#f9fafb' }}>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: window.innerWidth >= 768 ? 'repeat(2, minmax(0, 1fr))' : 'repeat(1, minmax(0, 1fr))',
                  gap: '16px' 
                }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Temperatura °C</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.temperatura}
                      onChange={(e) => setFormData({ ...formData, temperatura: e.target.value })}
                      style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Obs</label>
                    <input
                      type="text"
                      placeholder="Observacao"
                      value={formData.tempObservacoes}
                      onChange={(e) => setFormData({ ...formData, tempObservacoes: e.target.value })}
                      style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '8px', fontSize: '14px' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Observacoes Gerais</label>
              <textarea
                placeholder="Adicione observacoes importantes..."
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: '8px', padding: '12px', height: '80px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setCurrentScreen('home')}
                style={{ 
                  flex: '1', 
                  minWidth: '120px', 
                  backgroundColor: '#6b7280', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                VOLTAR
              </button>
              <button
                onClick={enviarWhatsApp}
                style={{ 
                  flex: '1', 
                  minWidth: '120px', 
                  backgroundColor: '#16a34a', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                <Send size={16} />
                WhatsApp
              </button>
              <button
                onClick={finalizarRonda}
                style={{ 
                  flex: '1', 
                  minWidth: '120px', 
                  backgroundColor: '#2563eb', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                FINALIZAR
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'resumo') {
    const ultimaRonda = rondas[0];
    if (!ultimaRonda) {
      setCurrentScreen('home');
      return null;
    }
    const mensagem = gerarMensagemWhatsApp(ultimaRonda);

    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '16px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '896px', margin: '0 auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', color: '#16a34a' }}>RONDA FINALIZADA</h2>

            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
              <h3 style={{ fontWeight: 'bold', marginBottom: '16px' }}>Mensagem para WhatsApp</h3>
              <div style={{ 
                backgroundColor: 'white', 
                border: '1px solid #dbeafe', 
                borderRadius: '8px', 
                padding: '16px', 
                marginBottom: '16px', 
                fontFamily: 'monospace', 
                fontSize: '14px', 
                whiteSpace: 'pre-wrap', 
                wordBreak: 'break-word', 
                maxHeight: '384px', 
                overflowY: 'auto' 
              }}>
                {mensagem}
              </div>
              <button
                onClick={() => copiarParaArea(mensagem)}
                style={{ 
                  width: '100%', 
                  backgroundColor: '#16a34a', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                <Check size={16} />
                COPIAR MENSAGEM
              </button>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={() => setCurrentScreen('home')}
                style={{ 
                  flex: '1', 
                  backgroundColor: '#2563eb', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                VOLTAR
              </button>
              <button
                onClick={() => setCurrentScreen('historico')}
                style={{ 
                  flex: '1', 
                  backgroundColor: '#9333ea', 
                  color: 'white', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  fontWeight: 'bold', 
                  border: 'none', 
                  cursor: 'pointer' 
                }}
              >
                HISTORICO
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'historico') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '16px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>HISTORICO DE RONDAS</h2>

            {rondas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <p style={{ color: '#6b7280', fontSize: '18px' }}>Nenhuma ronda registrada</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {rondas.map(ronda => (
                  <div key={ronda.id} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontWeight: 'bold', fontSize: '18px' }}>RONDA HSLS - {ronda.hora}</h3>
                        <p style={{ color: '#4b5563', fontSize: '14px' }}>Data: {ronda.data}</p>
                        <p style={{ color: '#4b5563', fontSize: '14px' }}>Responsavel: {ronda.responsavel}</p>
                        <p style={{ color: '#4b5563', fontSize: '14px' }}>Tipo: {ronda.tipo}</p>
                      </div>
                      <button
                        onClick={() => copiarParaArea(gerarMensagemWhatsApp(ronda))}
                        style={{ 
                          backgroundColor: '#16a34a', 
                          color: 'white', 
                          padding: '8px 16px', 
                          borderRadius: '8px', 
                          fontWeight: 'bold', 
                          fontSize: '14px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '4px', 
                          border: 'none', 
                          cursor: 'pointer' 
                        }}
                      >
                        <Check size={14} />
                        COPIAR
                      </button>
                    </div>

                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: window.innerWidth >= 768 ? 'repeat(4, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
                      gap: '16px', 
                      fontSize: '14px' 
                    }}>
                      <div>
                        <p style={{ fontWeight: '600', color: '#374151' }}>Máquinas OK:</p>
                        <p style={{ color: '#16a34a' }}>
                          {Object.values(ronda.consultorioDados).filter(c => c.maquina === true).length}/
                          {Object.values(ronda.consultorioDados).length}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontWeight: '600', color: '#374151' }}>Temperatura:</p>
                        <p style={{ color: '#2563eb' }}>{ronda.temperatura}°C</p>
                      </div>
                      <div>
                        <p style={{ fontWeight: '600', color: '#374151' }}>Setores OK:</p>
                        <p style={{ color: '#16a34a' }}>
                          {Object.values(ronda.setores).filter(s => s.status === true).length}/
                          {Object.keys(ronda.setores).length}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontWeight: '600', color: '#374151' }}>Paineis:</p>
                        <p style={{ color: ronda.paineisTotens ? '#16a34a' : '#ef4444' }}>
                          {ronda.paineisTotens ? 'OK' : 'Problema'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setCurrentScreen('home')}
              style={{ 
                width: '100%', 
                marginTop: '32px', 
                backgroundColor: '#2563eb', 
                color: 'white', 
                padding: '12px', 
                borderRadius: '8px', 
                fontWeight: 'bold', 
                border: 'none', 
                cursor: 'pointer' 
              }}
            >
              VOLTAR
            </button>
          </div>
        </div>
      </div>
    );
  }
}