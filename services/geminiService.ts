const fallbackMessage = (code: string) => `コード: ${code}`;

export const generateRiddleForCode = async (code: string): Promise<string> => {
  try {
    const params = new URLSearchParams({ code });
    const response = await fetch(`/api/riddle?${params.toString()}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch riddle (${response.status})`);
    }

    const data = (await response.json()) as { riddle?: string };
    return data.riddle || fallbackMessage(code);
  } catch (error) {
    console.error('Error fetching riddle:', error);
    return fallbackMessage(code);
  }
};
