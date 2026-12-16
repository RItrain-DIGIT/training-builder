export function getWorkingDirectory(): string {
  // process.cwd() resolves symlinks; PWD keeps the path as seen by the shell
  return process.env.PWD ?? process.cwd();
}

export function getTrainingDirectory(): string | undefined {
  return process.env.TRAINING_DIR;
}
