import { computed } from '@preact/signals'
import { Show } from '@preact/signals/utils'

import { type Config, config, setConfig } from './config.ts'
import { JobIcon } from './job-icon.tsx'
import { FishTimer } from './fish-timer.tsx'
import type { FC, Children } from './utils/preact.ts'

import * as styles from './setting.module.css.ts'
import * as toggle from './toggle-btn.module.css.ts'

type CheckableKeys = {
	[key in keyof Config]: boolean extends Config[key] ? key : never
}[keyof Config]

const Checkbox: FC<{
	name: CheckableKeys
	children: Children
}> = ({ name, children }) => (
	<label class={styles.checkboxItem}>
		<input
			type="checkbox"
			checked={config.value[name]}
			onChange={event => setConfig(name, event.currentTarget.checked)}
		/>
		<span class={styles.checkboxText}>{children}</span>
	</label>
)

const debugMode = computed(() => config.value.debugMode)

export const Setting: FC<{}> = () => (
	<details class={styles.setting}>
		<summary
			class={toggle.buttonWindow}
			onFocus={event => event.currentTarget.blur()}
		>
			<div class={toggle.buttonContent}>
				<JobIcon />
				<div class={toggle.closeButton}>{'\xd7'}</div>
				<FishTimer />
			</div>
		</summary>

		<div class={styles.settingInner}>
			<ul class={styles.section}>
				<Checkbox name="tartoPopup">자동으로 타르토 열기</Checkbox>
				<Checkbox name="hideWarrior">전투직일 때 목록 숨기기</Checkbox>
				<Checkbox name="hideOnCombat">
					전투 중 숨기기{' '}
					<span class={styles.subtext}>(Cactbot 필요)</span>
				</Checkbox>
				<Checkbox name="layoutMode">
					크기 조정 모드{' '}
					<span class={styles.subtext}>(위치 잠금 해제 필요)</span>
				</Checkbox>
				<Checkbox name="debugMode">디버그 모드</Checkbox>
			</ul>

			<Show when={debugMode}>
				<button onClick={() => window.location.reload()}>
					새로고침~~~~
				</button>
			</Show>
		</div>
	</details>
)
