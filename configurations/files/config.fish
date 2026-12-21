if status is-interactive
# Commands to run in interactive sessions can go here

alias school="cd /Users/akasako/Documents/forSchool/2026-27"

# python
mise activate fish | source # this sets up interactive sessions

# homebrew
export PATH="/opt/homebrew/bin:$PATH"
export PATH="/opt/homebrew/opt/openjdk/bin:$PATH"
export CPLUS_INCLUDE_PATH=~/kyopro/ac-library/

# Discord bots
# alias sshpi='TERM=xterm-256color ssh aksk@192.168.10.155'
# alias vpnpi='TERM=xterm-256color ssh aksk@10.66.66.1'

# vm ubuntu server
alias us26='ssh akasako@192.168.64.6'

# For competitive programming
# alias g++ g++-16
# alias gcc gcc-16
alias shojin="cd $HOME/kyopro/shojin/"
alias contest="cd $HOME/kyopro/contest/"

alias vim="nvim"

# scripts
export PATH="$PATH:$HOME/bin"

end
