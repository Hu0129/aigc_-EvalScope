// 配置管理模块

// 默认配置
const DEFAULT_CONFIG = {
    taskName: '',
    workDir: '',
    modelType: 'local',
    modelPath: 'D:\\AI_Projects\\model_cache\\Qwen2.5-3B-Instruct',
    modelId: 'qwen-turbo',
    modelDesc: '',
    datasets: ['health_bench'],
    datasetArgs: {
        health_bench: {
            version: 'Consensus'
        }
    },
    generationConfig: {
        batchSize: 2,
        maxTokens: 512,
        temperature: 0.1,
        topP: 0.9,
        doSample: false
    },
    judgeStrategy: 'LLM',
    judgeModelId: 'glm-4-flash',
    judgeWorkerNum: 4,
    apiProvider: 'zhipu',
    apiKey: '',
    advanced: {
        limit: {
            type: 'percent',
            value: 10
        },
        ignoreErrors: true,
        seed: 42,
        useCache: false
    }
};

// API URL 映射
const API_URLS = {
    zhipu: 'https://open.bigmodel.cn/api/paas/v4',
    aliyun: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    openai: 'https://api.openai.com/v1'
};

// 模型预设
const MODEL_PRESETS = {
    zhipu: [
        { id: 'glm-4-flash', desc: '快/稳/便宜' },
        { id: 'glm-4-air', desc: '高质量' },
        { id: 'glm-4', desc: '旗舰版' },
        { id: 'glm-3-turbo', desc: '通用版' },
        { id: 'glm-4v', desc: '多模态版' }
    ],
    aliyun: [
        { id: 'qwen-turbo', desc: '通义千问 Turbo' },
        { id: 'qwen-plus', desc: '通义千问 Plus' },
        { id: 'qwen-max', desc: '通义千问 Max' },
        { id: 'qwen-vl-plus', desc: '多模态 Plus' }
    ],
    openai: [
        { id: 'gpt-4o', desc: '最新多模态' },
        { id: 'gpt-4o-mini', desc: '轻量多模态' },
        { id: 'gpt-4-turbo', desc: 'Turbo 版本' },
        { id: 'gpt-3.5-turbo', desc: '经济版本' }
    ]
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    loadSavedConfig();
});

// 初始化表单
function initializeForm() {
    // 设置默认值
    Object.keys(DEFAULT_CONFIG).forEach(key => {
        if (key === 'datasets') {
            // 处理数据集复选框
            DEFAULT_CONFIG[key].forEach(dataset => {
                const checkbox = document.querySelector(`input[name="datasets"][value="${dataset}"]`);
                if (checkbox) checkbox.checked = true;
            });
        } else if (key === 'datasetArgs') {
            // 处理数据集参数
            Object.keys(DEFAULT_CONFIG[key]).forEach(dataset => {
                const version = DEFAULT_CONFIG[key][dataset].version;
                if (version) {
                    const radio = document.querySelector(`input[name="${dataset}_version"][value="${version}"]`);
                    if (radio) radio.checked = true;
                }
            });
        } else if (key === 'advanced') {
            // 处理高级配置
            Object.keys(DEFAULT_CONFIG[key]).forEach(advKey => {
                if (advKey === 'limit') {
                    // 处理数据量限制
                    const limitType = DEFAULT_CONFIG[key][advKey].type;
                    document.querySelector(`input[name="limitType"][value="${limitType}"]`).checked = true;
                    const valueInput = document.querySelector(`input[name="limit${limitType === 'percent' ? 'Percent' : 'Count'}"]`);
                    if (valueInput) valueInput.value = DEFAULT_CONFIG[key][advKey].value;
                } else {
                    // 处理其他高级选项
                    const checkbox = document.getElementById(advKey);
                    if (checkbox) checkbox.checked = DEFAULT_CONFIG[key][advKey];
                }
            });
        } else {
            // 处理普通字段
            const element = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = DEFAULT_CONFIG[key];
                } else {
                    element.value = DEFAULT_CONFIG[key];
                }
            }
        }
    });

    // 设置滑块显示值
    updateSliderValue('temperature');
    updateSliderValue('topP');
}

// 设置事件监听器
function setupEventListeners() {
    // 模型类型切换
    document.querySelectorAll('input[name="modelType"]').forEach(radio => {
        radio.addEventListener('change', handleModelTypeChange);
    });

    // 裁判策略切换
    document.getElementById('judgeStrategy').addEventListener('change', handleJudgeStrategyChange);

    // 裁判模型选择
    document.getElementById('judgeModelId').addEventListener('change', handleJudgeModelChange);
    document.getElementById('apiProvider').addEventListener('change', handleApiProviderChange);

    // 滑块变化
    document.querySelectorAll('input[type="range"]').forEach(slider => {
        slider.addEventListener('input', function() {
            updateSliderValue(this.id);
        });
    });

    // 数据量限制类型切换
    document.querySelectorAll('input[name="limitType"]').forEach(radio => {
        radio.addEventListener('change', handleLimitTypeChange);
    });

    // 数据集选择变化
    document.querySelectorAll('input[name="datasets"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleDatasetChange);
    });
}

// 处理模型类型切换
function handleModelTypeChange(e) {
    const isLocal = e.target.value === 'local';
    document.getElementById('localModelGroup').style.display = isLocal ? 'block' : 'none';
    document.getElementById('onlineModelGroup').style.display = isLocal ? 'none' : 'block';
}

// 处理裁判策略切换
function handleJudgeStrategyChange(e) {
    const strategy = e.target.value;
    const llmConfig = document.getElementById('llmJudgeConfig');

    if (strategy === 'LLM') {
        llmConfig.style.display = 'block';
    } else {
        llmConfig.style.display = 'none';
    }
}

// 处理裁判模型选择
function handleJudgeModelChange(e) {
    const isCustom = e.target.value === 'custom';
    document.getElementById('customJudgeModel').style.display = isCustom ? 'block' : 'none';
}

// 处理 API 提供商切换
function handleApiProviderChange(e) {
    const provider = e.target.value;
    const customUrlInput = document.getElementById('customApiUrl');

    if (provider === 'custom') {
        customUrlInput.style.display = 'block';
    } else {
        customUrlInput.style.display = 'none';
        // 更新模型选项
        updateModelOptions(provider);
    }
}

// 更新模型选项
function updateModelOptions(provider) {
    const select = document.getElementById('judgeModelId');
    const models = MODEL_PRESETS[provider] || [];

    // 清空现有选项（保留自定义选项）
    select.innerHTML = '<option value="custom">自定义</option>';

    // 添加模型选项
    models.forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = `${model.id} (${model.desc})`;
        select.appendChild(option);
    });

    // 重置自定义模型输入
    document.getElementById('customJudgeModel').style.display = 'none';
}

// 处理数据量限制类型切换
function handleLimitTypeChange(e) {
    const type = e.target.value;
    const percentInput = document.querySelector('input[name="limitPercent"]');
    const countInput = document.querySelector('input[name="limitCount"]');

    if (type === 'percent') {
        percentInput.disabled = false;
        countInput.disabled = true;
        countInput.value = '';
    } else if (type === 'count') {
        percentInput.disabled = true;
        countInput.disabled = false;
        percentInput.value = '';
    } else {
        percentInput.disabled = true;
        countInput.disabled = true;
        percentInput.value = '';
        countInput.value = '';
    }
}

// 处理数据集变化
function handleDatasetChange(e) {
    updateDatasetArgs();
}

// 更新数据集参数
function updateDatasetArgs() {
    const datasetArgs = document.getElementById('datasetArgs');
    const selectedDatasets = Array.from(document.querySelectorAll('input[name="datasets"]:checked'))
        .map(cb => cb.value);

    if (selectedDatasets.includes('health_bench')) {
        document.getElementById('healthBenchArgs').style.display = 'block';
    } else {
        document.getElementById('healthBenchArgs').style.display = 'none';
    }
}

// 更新滑块显示值
function updateSliderValue(sliderId) {
    const slider = document.getElementById(sliderId);
    const valueDisplay = slider.parentElement.querySelector('.slider-value');
    if (valueDisplay) {
        valueDisplay.textContent = slider.value;
    }
}

// 加载配置
function loadConfig() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();

        reader.onload = function(event) {
            try {
                const config = JSON.parse(event.target.result);
                applyConfig(config);
                showMessage('配置加载成功', 'success');
            } catch (error) {
                showMessage('配置文件格式错误', 'error');
            }
        };

        reader.readAsText(file);
    };

    input.click();
}

// 应用配置
function applyConfig(config) {
    // 清空表单
    document.getElementById('evalForm').reset();

    // 应用配置
    Object.keys(config).forEach(key => {
        if (key === 'datasets') {
            config[key].forEach(dataset => {
                const checkbox = document.querySelector(`input[name="datasets"][value="${dataset}"]`);
                if (checkbox) checkbox.checked = true;
            });
        } else if (key === 'datasetArgs') {
            Object.keys(config[key]).forEach(dataset => {
                const version = config[key][dataset].version;
                if (version) {
                    const radio = document.querySelector(`input[name="${dataset}_version"][value="${version}"]`);
                    if (radio) radio.checked = true;
                }
            });
        } else if (key === 'generationConfig') {
            Object.keys(config[key]).forEach(gKey => {
                const element = document.getElementById(gKey) || document.querySelector(`[name="${gKey}"]`);
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = config[key][gKey];
                    } else {
                        element.value = config[key][gKey];
                    }
                }
                updateSliderValue(gKey);
            });
        } else if (key === 'advanced') {
            Object.keys(config[key]).forEach(advKey => {
                if (advKey === 'limit') {
                    const limitType = config[key][advKey].type;
                    document.querySelector(`input[name="limitType"][value="${limitType}"]`).checked = true;
                    const valueInput = document.querySelector(`input[name="limit${limitType === 'percent' ? 'Percent' : 'Count'}"]`);
                    if (valueInput) valueInput.value = config[key][advKey].value;
                } else {
                    const checkbox = document.getElementById(advKey);
                    if (checkbox) checkbox.checked = config[key][advKey];
                }
            });
        } else {
            const element = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = config[key];
                } else {
                    element.value = config[key];
                }
            }
        }
    });

    // 触发相关事件
    document.querySelector('input[name="modelType"]:checked').dispatchEvent(new Event('change'));
    document.getElementById('judgeStrategy').dispatchEvent(new Event('change'));
    document.getElementById('apiProvider').dispatchEvent(new Event('change'));
}

// 保存配置
function saveConfig() {
    const config = getConfig();
    const json = JSON.stringify(config, null, 2);

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `eval_config_${new Date().getTime()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage('配置已保存', 'success');
}

// 获取当前配置
function getConfig() {
    const config = {};

    // 基础信息
    config.taskName = document.getElementById('taskName').value;
    config.workDir = document.getElementById('workDir').value;

    // 模型配置
    config.modelType = document.querySelector('input[name="modelType"]:checked').value;
    if (config.modelType === 'local') {
        config.modelPath = document.getElementById('modelPath').value;
    } else {
        config.modelId = document.getElementById('modelId').value;
    }
    config.modelDesc = document.getElementById('modelDesc').value;

    // 数据集
    config.datasets = Array.from(document.querySelectorAll('input[name="datasets"]:checked'))
        .map(cb => cb.value);

    // 数据集参数
    config.datasetArgs = {};
    if (config.datasets.includes('health_bench')) {
        const version = document.querySelector('input[name="health_bench_version"]:checked').value;
        config.datasetArgs.health_bench = { version };
    }

    // 生成配置
    config.generationConfig = {
        batchSize: parseInt(document.getElementById('batchSize').value),
        maxTokens: parseInt(document.getElementById('maxTokens').value),
        temperature: parseFloat(document.getElementById('temperature').value),
        topP: parseFloat(document.getElementById('topP').value),
        doSample: document.getElementById('doSample').checked
    };

    // 裁判配置
    config.judgeStrategy = document.getElementById('judgeStrategy').value;
    if (config.judgeStrategy === 'LLM') {
        config.judgeModelId = document.getElementById('judgeModelId').value;
        config.judgeWorkerNum = parseInt(document.getElementById('judgeWorkerNum').value);
        config.apiProvider = document.getElementById('apiProvider').value;

        if (config.apiProvider === 'custom') {
            config.apiUrl = document.getElementById('customApiUrl').value;
        } else {
            config.apiUrl = API_URLS[config.apiProvider];
        }

        config.apiKey = document.getElementById('apiKey').value;
    }

    // 高级配置
    const limitType = document.querySelector('input[name="limitType"]:checked').value;
    config.advanced = {
        limit: {
            type: limitType,
            value: limitType === 'percent'
                ? parseInt(document.querySelector('input[name="limitPercent"]').value)
                : parseInt(document.querySelector('input[name="limitCount"]').value)
        },
        ignoreErrors: document.getElementById('ignoreErrors').checked,
        seed: parseInt(document.getElementById('seed').value),
        useCache: document.getElementById('useCache').checked
    };

    return config;
}

// 加载保存的配置
function loadSavedConfig() {
    const saved = localStorage.getItem('evalConfig_last');
    if (saved) {
        try {
            const config = JSON.parse(saved);
            // 如果没有选择数据集，默认选择 HealthBench
            if (!config.datasets || config.datasets.length === 0) {
                config.datasets = ['health_bench'];
            }
            applyConfig(config);
        } catch (error) {
            console.log('加载保存的配置失败:', error);
        }
    }
}

// 显示消息
function showMessage(message, type = 'info') {
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `message message-${type}`;
    messageEl.textContent = message;

    // 添加到页面
    document.body.appendChild(messageEl);

    // 3秒后移除
    setTimeout(() => {
        messageEl.remove();
    }, 3000);
}

// 保存配置到本地存储
function saveConfigToStorage() {
    const config = getConfig();
    localStorage.setItem('evalConfig_last', JSON.stringify(config));
}

// 确认函数已加载到全局作用域
console.log('[CONFIG] getConfig loaded:', typeof getConfig);
console.log('[CONFIG] showMessage loaded:', typeof showMessage);
console.log('[CONFIG] saveConfigToStorage loaded:', typeof saveConfigToStorage);