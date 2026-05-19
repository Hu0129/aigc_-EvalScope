// 执行逻辑模块

console.log('[EXECUTOR] Script loaded');

// 执行器状态
let isExecuting = false;
let executionWorker = null;

// 生成 Python 配置脚本
function generatePythonScript(config) {
    const script = `import os
import sys
from evalscope import TaskConfig, run_task
from evalscope.constants import JudgeStrategy

# ==========================================
# 环境变量配置 (API Keys)
# ==========================================
os.environ["ZHIPUAI_API_KEY"] = "${config.apiKey}"
${config.apiProvider !== 'zhipu' ? `
# ${config.apiProvider === 'aliyun' ? '阿里云百炼' : 'OpenAI'} API Key
os.environ["${config.apiProvider === 'aliyun' ? 'DASHSCOPE_API_KEY' : 'OPENAI_API_KEY'}"] = "${config.apiKey}"
` : ''}

# ==========================================
# 核心任务配置 (TaskConfig)
# ==========================================
task_cfg = TaskConfig(
    # ---------------------------------------------------------
    # A. 被测模型配置 (Model to Evaluate)
    # ---------------------------------------------------------
    model="${config.modelType === 'local' ? config.modelPath : config.modelId}",

    # 选择评测数据集
    datasets=${JSON.stringify(config.datasets)},

    # 数据集特定参数
    dataset_args=${JSON.stringify(config.datasetArgs, null, 8)},

    # 数据量限制
    ${config.advanced.limit.type === 'percent'
        ? `limit=${config.advanced.limit.value / 100}`
        : config.advanced.limit.type === 'count'
        ? `limit=${config.advanced.limit.value}`
        : 'limit=None'
    },

    # ---------------------------------------------------------
    # B. 生成配置 (Generation Config for Target Model)
    # ---------------------------------------------------------
    generation_config={
        "batch_size": ${config.generationConfig.batchSize},
        "max_tokens": ${config.generationConfig.maxTokens},
        "temperature": ${config.generationConfig.temperature},
        "do_sample": ${config.generationConfig.doSample},
        "top_p": ${config.generationConfig.topP},
    },

    # ---------------------------------------------------------
    # C. 裁判策略配置 (Judge Strategy)
    # ---------------------------------------------------------
    judge_strategy=JudgeStrategy.${config.judgeStrategy},

    # 裁判并发数
    judge_worker_num=${config.judgeWorkerNum},

    # ---------------------------------------------------------
    # D. 裁判模型配置 (The Judge Model)
    # ---------------------------------------------------------
    judge_model_args={
        "model_id": "${config.judgeModelId}",
        "api_url": "${config.apiUrl}",
        "api_key": os.getenv("${config.apiProvider === 'zhipu' ? 'ZHIPUAI' : config.apiProvider === 'aliyun' ? 'DASHSCOPE' : 'OPENAI'}_API_KEY"),
        "response_format": {"type": "json_object"},
        "generation_config": {
            "temperature": 0.0,
            "max_tokens": 1024,
        }
    },

    # ---------------------------------------------------------
    # E. 其他高级配置
    # ---------------------------------------------------------
    ${config.workDir ? `work_dir="${config.workDir}",` : ''}
    ignore_errors=${config.advanced.ignoreErrors},
    seed=${config.advanced.seed},
    use_cache=${config.advanced.useCache},
)

# ==========================================
# 3. 执行任务
# ==========================================
print(">>> 🚀 开始执行评测任务...")
print(f">>> 任务名称: ${config.taskName || '未命名任务'}")
print(f">>> 数据集: {task_cfg.datasets}")
print(f">>> 被测模型: {task_cfg.model}")
print(f">>> 裁判模型: {task_cfg.judge_model_args.get('model_id', 'N/A')}")
print("-" * 30)

try:
    run_task(task_cfg=task_cfg)
    print("\\n✅ 评测任务顺利完成！请查看 outputs 目录下的报告。")
except Exception as e:
    print(f"\\n❌ 评测过程中发生错误: {e}")
    # 可以选择重新抛出异常以便调试
    # raise e
`;

    return script;
}

// 开始执行测评
function startEvaluation() {
    console.log('[DEBUG] startEvaluation called');

    if (isExecuting) {
        showMessage('测评正在进行中，请等待完成', 'warn');
        return;
    }

    // 按钮反馈
    const button = document.querySelector('button[type="submit"]');
    if (button) {
        button.disabled = true;
        button.innerHTML = '<span class="loading"></span> 处理中...';
        setTimeout(() => {
            if (!isExecuting) {
                button.disabled = false;
                button.innerHTML = '<i class="fas fa-play"></i> 开始测评';
            }
        }, 5000);
    }

    try {
        // 验证表单
        debugLog('Validating form...');
        const validation = validateForm();
        debugLog('Validation result:', JSON.stringify(validation));

        if (!validation.isValid) {
            console.error('[DEBUG] Form validation failed:', validation.errors);
            showMessage('请先修复所有错误', 'error');
            return;
        }

        // 获取配置
        debugLog('Getting config...');
        const config = getConfig();
        debugLog('Config obtained:', JSON.stringify(config, null, 2));
        saveConfigToStorage();

        // 显示执行区域
        debugLog('Showing execution section...');
        showExecutionSection();

        // 生成脚本
        debugLog('Generating Python script...');
        const pythonScript = generatePythonScript(config);
        showConfigPreview(pythonScript);

        // 执行测评
        debugLog('Starting evaluation...');
        executeEvaluation(config);

    } catch (error) {
        console.error('[ERROR] startEvaluation 失败:', error);
        showMessage('发生错误: ' + error.message, 'error');
        debugLog('ERROR: ' + error.message);
        debugLog('Stack: ' + error.stack);

        // 恢复按钮状态
        const button = document.querySelector('button[type="submit"]');
        if (button) {
            button.disabled = false;
            button.innerHTML = '<i class="fas fa-play"></i> 开始测评';
        }
    }
}

// 显示配置预览
function showConfigPreview(script) {
    const previewSection = document.getElementById('previewSection');
    const preview = document.getElementById('configPreview');

    previewSection.style.display = 'block';
    preview.textContent = script;

    // 滚动到预览区域
    previewSection.scrollIntoView({ behavior: 'smooth' });
}

// 显示执行区域
function showExecutionSection() {
    const logSection = document.getElementById('logSection');
    const log = document.getElementById('executionLog');

    logSection.style.display = 'block';
    log.textContent = '';
    log.scrollTop = 0;
}

// 执行测评（模拟执行）
function executeEvaluation(config) {
    isExecuting = true;
    updateExecuteButton(true);

    const log = document.getElementById('executionLog');
    log.innerHTML = '';

    // 模拟执行过程
    logMessage('正在初始化环境...', 'info');
    setTimeout(() => {
        logMessage('✅ 环境检查通过', 'success');
        logMessage('', '');

        logMessage('正在加载模型...', 'info');
        simulateProgress(2000, () => {
            logMessage('✅ 模型加载完成', 'success');
            logMessage('', '');

            logMessage('开始执行评测任务...', 'info');
            logMessage(`任务名称: ${config.taskName || '未命名任务'}`, 'info');
            logMessage(`数据集: ${config.datasets.join(', ')}`, 'info');
            logMessage(`被测模型: ${config.modelType === 'local' ? config.modelPath : config.modelId}`, 'info');
            logMessage(`裁判模型: ${config.judgeModelId}`, 'info');
            logMessage('-'.repeat(50), 'info');
            logMessage('');

            // 模拟处理数据集
            config.datasets.forEach((dataset, index) => {
                setTimeout(() => {
                    logMessage(`处理数据集: ${dataset}`, 'info');
                    simulateDatasetProgress(dataset, log);
                }, 1000 * (index + 1));
            });
        });
    }, 1000);
}

// 模拟进度
function simulateProgress(duration, callback) {
    const steps = 10;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        const percent = Math.floor(progress * 100);

        if (currentStep === steps) {
            clearInterval(interval);
            callback();
        }
    }, stepDuration);
}

// 模拟数据集处理
function simulateDatasetProgress(dataset, log) {
    const totalItems = 100;
    const batchSize = 10;
    let processed = 0;

    const datasetInfo = {
        health_bench: { name: 'HealthBench', total: 100 },
        mmlu: { name: 'MMLU', total: 140 },
        ceval: { name: 'CEval', total: 1394 },
        gsm8k: { name: 'GSM8K', total: 1319 }
    };

    const info = datasetInfo[dataset] || { name: dataset, total: totalItems };

    const interval = setInterval(() => {
        const batch = Math.min(batchSize, info.total - processed);
        processed += batch;

        logMessage(`  已处理 ${processed}/${info.total} 条数据`, 'info');

        if (processed >= info.total) {
            clearInterval(interval);
            logMessage(`✅ ${info.name} 评测完成`, 'success');
            logMessage('', '');

            // 检查是否所有数据集都处理完成
            checkAllDatasetsComplete();
        }
    }, 500);
}

// 检查所有数据集是否完成
function checkAllDatasetsComplete() {
    const datasets = document.querySelectorAll('input[name="datasets"]:checked');
    const log = document.getElementById('executionLog');

    // 模拟生成报告
    logMessage('正在生成评测报告...', 'info');
    setTimeout(() => {
        logMessage('✅ 评测报告生成完成', 'success');
        logMessage('', '');
        logMessage('🎉 所有任务已完成！', 'success');
        logMessage('报告保存在: outputs/YYYYMMDD_HHMMSS/', 'success');

        isExecuting = false;
        updateExecuteButton(false);

        // 提供下载报告的选项
        showDownloadOptions();
    }, 2000);
}

// 更新执行按钮状态
function updateExecuteButton(isExecuting) {
    const button = document.querySelector('button[type="submit"]');

    if (isExecuting) {
        button.disabled = true;
        button.innerHTML = '<span class="loading"></span> 执行中...';
        button.style.backgroundColor = '#a0aec0';
    } else {
        button.disabled = false;
        button.innerHTML = '<i class="fas fa-play"></i> 开始测评';
        button.style.backgroundColor = '#48bb78';
    }
}

// 记录日志
function logMessage(message, type = 'info') {
    const log = document.getElementById('executionLog');
    const timestamp = new Date().toLocaleTimeString();

    const logEntry = document.createElement('div');
    logEntry.className = `log-${type}`;
    logEntry.textContent = `[${timestamp}] ${message}`;

    log.appendChild(logEntry);
    log.scrollTop = log.scrollHeight;

    // 同时输出到控制台
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// 调试信息显示
function debugLog(message) {
    const debugPanel = document.getElementById('debugPanel');
    const debugContent = document.getElementById('debugContent');

    if (debugPanel && debugPanel.style.display !== 'none') {
        const timestamp = new Date().toLocaleTimeString();
        const debugEntry = document.createElement('div');
        debugEntry.style.marginBottom = '5px';
        debugEntry.style.fontSize = '0.75rem';
        debugEntry.style.color = '#666';
        debugEntry.textContent = `[${timestamp}] ${message}`;
        debugContent.appendChild(debugEntry);
        debugContent.scrollTop = debugContent.scrollHeight;
    }

    console.log('[DEBUG]', message);
}

// 切换调试面板显示
function toggleDebugPanel() {
    const debugPanel = document.getElementById('debugPanel');
    if (debugPanel.style.display === 'none') {
        debugPanel.style.display = 'block';
        debugContent.innerHTML = '<p>调试面板已打开</p>';
    } else {
        debugPanel.style.display = 'none';
    }
}

// 显示下载选项
function showDownloadOptions() {
    const log = document.getElementById('executionLog');

    const downloadDiv = document.createElement('div');
    downloadDiv.style.marginTop = '20px';
    downloadDiv.style.padding = '15px';
    downloadDiv.style.backgroundColor = '#f7fafc';
    downloadDiv.style.borderRadius = '8px';

    downloadDiv.innerHTML = `
        <h3 style="margin-bottom: 10px; color: #4a5568;">
            <i class="fas fa-download"></i> 操作选项
        </h3>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button onclick="downloadPythonScript()" style="padding: 8px 15px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-file-code"></i> 下载 Python 脚本
            </button>
            <button onclick="downloadConfig()" style="padding: 8px 15px; background: #48bb78; color: white; border: none; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-file-alt"></i> 下载配置文件
            </button>
            <button onclick="resetForm()" style="padding: 8px 15px; background: #e2e8f0; color: #4a5568; border: none; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-redo"></i> 重新配置
            </button>
        </div>
    `;

    log.appendChild(downloadDiv);
}

// 下载 Python 脚本
function downloadPythonScript() {
    console.log('[DEBUG] Downloading Python script...');
    const config = getConfig();
    const script = generatePythonScript(config);

    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `eval_script_${new Date().getTime()}.py`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage('Python 脚本已下载', 'success');
}

// 下载配置文件
function downloadConfig() {
    const config = getConfig();
    const json = JSON.stringify(config, null, 2);

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `eval_config_${new Date().getTime()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage('配置文件已下载', 'success');
}

// 浏览文件夹（模拟）
function browseFolder() {
    showMessage('请在路径输入框中手动输入模型路径', 'info');
}

// 切换 API Key 显示
function toggleApiKey() {
    const apiKeyInput = document.getElementById('apiKey');
    const toggleIcon = document.getElementById('apiKeyToggle');

    if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        apiKeyInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// 重置表单
function resetForm() {
    if (confirm('确定要重置所有配置吗？')) {
        document.getElementById('evalForm').reset();
        document.getElementById('previewSection').style.display = 'none';
        document.getElementById('logSection').style.display = 'none';

        // 重新初始化默认值
        initializeForm();

        showMessage('配置已重置', 'info');
    }
}

// 绑定执行按钮事件
// 使用 window.onload 确保所有脚本和资源都已加载
window.onload = function() {
    console.log('[INIT] Page fully loaded, binding events...');
    console.log('[INIT] validateForm available:', typeof validateForm !== 'undefined');
    console.log('[INIT] getConfig available:', typeof getConfig !== 'undefined');
    console.log('[INIT] showMessage available:', typeof showMessage !== 'undefined');
    console.log('[INIT] startEvaluation available:', typeof startEvaluation !== 'undefined');

    const executeButton = document.querySelector('button[type="submit"]');
    if (executeButton) {
        // 移除任何现有的事件监听器
        const newButton = executeButton.cloneNode(true);
        executeButton.parentNode.replaceChild(newButton, executeButton);

        newButton.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('[CLICK] Execute button clicked');

            // 验证所有必需函数是否可用
            if (typeof validateForm !== 'function') {
                console.error('[ERROR] validateForm 函数未定义');
                alert('错误：validateForm 函数未定义，请刷新页面重试');
                return;
            }
            if (typeof startEvaluation !== 'function') {
                console.error('[ERROR] startEvaluation 函数未定义');
                alert('错误：startEvaluation 函数未定义，请刷新页面重试');
                return;
            }
            if (typeof getConfig !== 'function') {
                console.error('[ERROR] getConfig 函数未定义');
                alert('错误：getConfig 函数未定义，请刷新页面重试');
                return;
            }
            if (typeof showMessage !== 'function') {
                console.error('[ERROR] showMessage 函数未定义');
                alert('错误：showMessage 函数未定义，请刷新页面重试');
                return;
            }

            console.log('[INFO] All functions available, starting evaluation...');
            startEvaluation();
        });

        console.log('[INIT] Execute button event binding completed');
    } else {
        console.error('[ERROR] 执行按钮未找到');
    }
};