import { useMemo } from 'react';
import type { ControllerRenderProps } from 'react-hook-form';
import JoditEditor from 'jodit-react';
import { useTheme } from '@Providers/ThemeProviders';

interface EditorFieldProps {
  field: ControllerRenderProps<any, any>;
}

export function EditorField({ field }: EditorFieldProps) {
  const { theme } = useTheme();
  
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: 'Start writing your content here...',
      height: 400,
      theme: isDark ? 'dark' : 'default',
    }),
    [isDark]
  );

  return (
    <div className="border rounded-md overflow-hidden">
      <JoditEditor
        value={field.value || ''}
        config={config}
        onBlur={field.onChange}
        onChange={() => {}}
      />
    </div>
  );
}
