import styles from "./workspace.module.css";

export function InternOnboardingSteps({ current }: { current: number }) {
  return (
    <ol aria-label="Onboarding progress" className={styles.steps}>
      {["Password", "Profile", "₹499 Fee", "Active Workspace"].map(
        (label, index) => (
          <li
            key={label}
            aria-current={current === index + 1 ? "step" : undefined}
          >
            <span aria-hidden="true">{index + 1}.</span> {label}
          </li>
        ),
      )}
    </ol>
  );
}
