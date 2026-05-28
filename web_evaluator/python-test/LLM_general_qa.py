from evalscope import TaskConfig, run_task
from evalscope.constants import JudgeStrategy
#LLM_general_qa.py 评测配置示例，展示了如何使用 EvalScope 评测一个通用问答（General QA）任务。被测模型和裁判模型均为 Qwen2.5 3B，通过 Ollama 的 OpenAI 兼容接口调用。评测数据集为 general_qa，子集为 medical_qa_no_ref。裁判配置为 numeric 类型，评测并发数为 5，结果输出目录固定为桌面上的 outputs 文件夹。
task_cfg = TaskConfig(
    # 被测模型：通过 Ollama 的 OpenAI 兼容接口调用
    model="qwen2.5:3b",
    eval_type="openai_api",
    api_url="http://127.0.0.1:11434/v1",
    api_key="EMPTY",

    # QA 数据集
    datasets=["general_qa"],
    dataset_args={
        "general_qa": {
            "local_path": r"D:\浏览器下载区\自定义测试集\qa",
            "subset_list": ["medical_qa_no_ref"],
        }
    },

    # LLM 裁判配置
    judge_model_args={
        "model_id": "qwen2.5:3b",
        "api_url": "http://127.0.0.1:11434/v1",
        "api_key": "EMPTY",
        "generation_config": {
            "temperature": 0.0,
            "max_tokens": 4096,
        },
        # 有参考答案时用 pattern
        # 无参考答案时用 numeric
        "score_type": "numeric",
    },

    # 评测并发数
    eval_batch_size=5,

    # 启用 LLM 裁判
    judge_strategy=JudgeStrategy.LLM,

    # 可选：固定输出目录，便于找结果
    work_dir=r"C:\Users\32531\Desktop\outputs"
)

run_task(task_cfg=task_cfg)
