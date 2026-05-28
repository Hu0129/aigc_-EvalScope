from evalscope import TaskConfig, run_task
# 有参考答案的评测，计算 ROUGE 和 BLEU 分数
task_cfg = TaskConfig(
    model='Qwen/Qwen2.5-0.5B-Instruct',
    datasets=['general_qa'],  # 数据格式，问答题格式固定为 'general_qa'
    dataset_args={
        'general_qa': {
            "local_path": "custom_eval/text/qa",  # 自定义数据集路径
            "subset_list": [
                # 评测数据集名称，上述 *.jsonl 中的 *，可配置多个子数据集
                "example"
            ]
        }
    },
)

run_task(task_cfg=task_cfg)