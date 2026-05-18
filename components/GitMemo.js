'use client';
import React, { useState, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, IconButton,
  Snackbar, Tooltip, Chip, InputAdornment
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'next-i18next/pages';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { MOBILE_SIDE_PADDING } from '../theme';

const GIT_COMMANDS = [
  {
    category: 'Setup',
    commands: [
      { cmd: 'git config --global user.name "Name"', desc: 'Set global username' },
      { cmd: 'git config --global user.email "email"', desc: 'Set global email' },
      { cmd: 'git config --list', desc: 'List all config settings' },
    ],
  },
  {
    category: 'Init',
    commands: [
      { cmd: 'git init', desc: 'Initialize a local repository' },
      { cmd: 'git clone <url>', desc: 'Clone a remote repository' },
      { cmd: 'git clone <url> <dir>', desc: 'Clone into a specific directory' },
    ],
  },
  {
    category: 'Staging',
    commands: [
      { cmd: 'git status', desc: 'Show working tree status' },
      { cmd: 'git add <file>', desc: 'Stage a specific file' },
      { cmd: 'git add .', desc: 'Stage all changes' },
      { cmd: 'git add -p', desc: 'Stage changes interactively' },
      { cmd: 'git diff', desc: 'Show unstaged changes' },
      { cmd: 'git diff --staged', desc: 'Show staged changes' },
      { cmd: 'git restore <file>', desc: 'Discard working directory changes' },
      { cmd: 'git restore --staged <file>', desc: 'Unstage a file' },
    ],
  },
  {
    category: 'Committing',
    commands: [
      { cmd: 'git commit -m "message"', desc: 'Commit staged changes' },
      { cmd: 'git commit -am "message"', desc: 'Stage tracked files and commit' },
      { cmd: 'git commit --amend', desc: 'Modify the last commit' },
      { cmd: 'git log', desc: 'Show commit history' },
      { cmd: 'git log --oneline --graph', desc: 'Compact graph log' },
      { cmd: 'git show <commit>', desc: 'Show commit details' },
    ],
  },
  {
    category: 'Branching',
    commands: [
      { cmd: 'git branch', desc: 'List local branches' },
      { cmd: 'git branch -a', desc: 'List all branches (including remote)' },
      { cmd: 'git branch <name>', desc: 'Create a new branch' },
      { cmd: 'git checkout <branch>', desc: 'Switch to a branch' },
      { cmd: 'git checkout -b <branch>', desc: 'Create and switch to new branch' },
      { cmd: 'git switch <branch>', desc: 'Switch branch (modern)' },
      { cmd: 'git switch -c <branch>', desc: 'Create and switch (modern)' },
      { cmd: 'git branch -d <branch>', desc: 'Delete a merged branch' },
      { cmd: 'git branch -D <branch>', desc: 'Force delete a branch' },
    ],
  },
  {
    category: 'Merging',
    commands: [
      { cmd: 'git merge <branch>', desc: 'Merge branch into current' },
      { cmd: 'git merge --no-ff <branch>', desc: 'Merge with a merge commit' },
      { cmd: 'git rebase <branch>', desc: 'Rebase onto a branch' },
      { cmd: 'git rebase -i HEAD~n', desc: 'Interactive rebase last n commits' },
      { cmd: 'git cherry-pick <commit>', desc: 'Apply a specific commit' },
    ],
  },
  {
    category: 'Stashing',
    commands: [
      { cmd: 'git stash', desc: 'Stash working changes' },
      { cmd: 'git stash push -m "msg"', desc: 'Stash with a message' },
      { cmd: 'git stash list', desc: 'List stashes' },
      { cmd: 'git stash pop', desc: 'Apply and remove latest stash' },
      { cmd: 'git stash apply stash@{n}', desc: 'Apply a specific stash' },
      { cmd: 'git stash drop stash@{n}', desc: 'Delete a stash' },
      { cmd: 'git stash clear', desc: 'Remove all stashes' },
    ],
  },
  {
    category: 'Viewing',
    commands: [
      { cmd: 'git log --author="name"', desc: 'Filter commits by author' },
      { cmd: 'git log --since="2 weeks ago"', desc: 'Commits in last 2 weeks' },
      { cmd: 'git blame <file>', desc: 'Show who changed each line' },
      { cmd: 'git diff <branch1>..<branch2>', desc: 'Diff between two branches' },
      { cmd: 'git tag', desc: 'List all tags' },
      { cmd: 'git tag -a v1.0 -m "msg"', desc: 'Create an annotated tag' },
    ],
  },
  {
    category: 'Remotes',
    commands: [
      { cmd: 'git remote -v', desc: 'List remote connections' },
      { cmd: 'git remote add origin <url>', desc: 'Add a remote' },
      { cmd: 'git fetch origin', desc: 'Fetch from remote' },
      { cmd: 'git pull', desc: 'Fetch and merge from remote' },
      { cmd: 'git pull --rebase', desc: 'Fetch and rebase from remote' },
      { cmd: 'git push origin <branch>', desc: 'Push branch to remote' },
      { cmd: 'git push -u origin <branch>', desc: 'Push and set upstream' },
      { cmd: 'git push --force-with-lease', desc: 'Safe force push' },
      { cmd: 'git push origin --delete <branch>', desc: 'Delete remote branch' },
    ],
  },
  {
    category: 'Undo',
    commands: [
      { cmd: 'git revert <commit>', desc: 'Revert a commit (safe)' },
      { cmd: 'git reset --soft HEAD~1', desc: 'Undo last commit, keep staged' },
      { cmd: 'git reset --mixed HEAD~1', desc: 'Undo last commit, keep unstaged' },
      { cmd: 'git reset --hard HEAD~1', desc: 'Undo last commit, discard changes' },
      { cmd: 'git clean -fd', desc: 'Remove untracked files/dirs' },
      { cmd: 'git reflog', desc: 'Show history of HEAD movements' },
    ],
  },
];

const GitMemo = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => setSnackbar({ open: true, message: t('common.copySuccess') }))
      .catch(() => setSnackbar({ open: true, message: t('common.copyFail') }));
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return GIT_COMMANDS;
    return GIT_COMMANDS.map(cat => ({
      ...cat,
      commands: cat.commands.filter(
        c => c.cmd.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
      ),
    })).filter(cat => cat.commands.length > 0);
  }, [search]);

  return (
    <Container maxWidth={false} sx={{ mt: isMobile ? 2 : 4, px: { xs: `${MOBILE_SIDE_PADDING}px`, sm: 3 }, maxWidth: '900px', mx: 'auto' }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h1" align="center" gutterBottom sx={{ mb: 3 }}>
        {t('gitMemo.title')}
      </Typography>

      <TextField
        fullWidth
        placeholder={t('gitMemo.searchPlaceholder')}
        value={search}
        onChange={e => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      {filtered.map(cat => (
        <Paper key={cat.category} elevation={2} sx={{ mb: 2, overflow: 'hidden' }}>
          <Box sx={{ px: 2, py: 1, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip label={cat.category} size="small" color="primary" />
            <Typography variant="body2" color="text.secondary">{cat.commands.length} commands</Typography>
          </Box>
          {cat.commands.map((item, idx) => (
            <Box
              key={idx}
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 2,
                py: 1.2,
                borderTop: idx > 0 ? '1px solid' : 'none',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
                gap: 1,
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  component="code"
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: 13,
                    bgcolor: 'action.selected',
                    px: 0.8,
                    py: 0.3,
                    borderRadius: 1,
                    display: 'inline-block',
                    wordBreak: 'break-all',
                  }}
                >
                  {item.cmd}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                  {item.desc}
                </Typography>
              </Box>
              <Tooltip title={t('common.copy')}>
                <IconButton size="small" onClick={() => handleCopy(item.cmd)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          ))}
        </Paper>
      ))}

      {filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">{t('gitMemo.noResults')}</Typography>
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
};

export default GitMemo;
